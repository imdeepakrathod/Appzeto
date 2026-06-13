import { FilterQuery, SortOrder } from "mongoose";
import { Ticket, TicketDocument } from "../models/Ticket.js";
import { STATUS_TRANSITIONS } from "../utils/constants.js";
import { HttpError } from "../utils/httpError.js";
import type {
  CommentInput,
  CreateTicketInput,
  ListQueryInput,
  UpdateTicketInput
} from "../utils/validators.js";
import { chooseAgent, promoteQueuedTickets } from "./assignmentService.js";
import { applySlaEscalation, serializeTicket } from "./slaService.js";

const populateAgent = { path: "assignedAgent", select: "name maxLoad" };

function assertTransition(current: string, next?: string) {
  if (!next || current === next) return;

  const allowed = STATUS_TRANSITIONS[current as keyof typeof STATUS_TRANSITIONS] ?? [];
  if (!allowed.includes(next as never)) {
    throw new HttpError(400, `Invalid status transition: ${current} -> ${next}`);
  }
}

async function findLatestOr404(id: string) {
  const ticket = await Ticket.findById(id).populate(populateAgent);
  if (!ticket) {
    throw new HttpError(404, "Ticket not found");
  }
  return ticket;
}

export async function createTicket(input: CreateTicketInput) {
  const agent = await chooseAgent();
  const ticket = await Ticket.create({
    ...input,
    status: agent ? "Open" : "Queued",
    assignedAgent: agent?._id ?? null,
    history: [
      { type: "created", actor: "system", note: "Ticket created" },
      agent
        ? {
            type: "assigned",
            to: agent.name,
            actor: "system",
            note: "Auto-assigned by lowest load percentage"
          }
        : {
            type: "assigned",
            to: "Queued",
            actor: "system",
            note: "All agents are at capacity"
          }
    ]
  });

  const populated = await ticket.populate(populateAgent);
  return serializeTicket(populated);
}

export async function listTickets(query: ListQueryInput) {
  await applySlaEscalation();

  const filter: FilterQuery<TicketDocument> = {};
  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.search) {
    filter.$or = [
      { title: { $regex: query.search, $options: "i" } },
      { description: { $regex: query.search, $options: "i" } }
    ];
  }

  const [field, direction] = query.sort.split(":") as [string, "asc" | "desc"];
  const sort: Record<string, SortOrder> = { [field]: direction === "asc" ? 1 : -1 };
  const skip = (query.page - 1) * query.limit;

  const [tickets, total] = await Promise.all([
    Ticket.find(filter).populate(populateAgent).sort(sort).skip(skip).limit(query.limit),
    Ticket.countDocuments(filter)
  ]);

  return {
    data: tickets.map(serializeTicket),
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / query.limit))
  };
}

export async function getTicket(id: string) {
  await applySlaEscalation(id);
  const ticket = await findLatestOr404(id);
  return serializeTicket(ticket);
}

export async function updateTicket(id: string, input: UpdateTicketInput) {
  await applySlaEscalation(id);
  const latest = await findLatestOr404(id);

  if (latest.version !== input.version) {
    throw new HttpError(409, "Version conflict", { latest: serializeTicket(latest) });
  }

  assertTransition(latest.status, input.status);

  const updates: Record<string, unknown> = {};
  for (const key of ["title", "description", "category", "priority", "status"] as const) {
    if (input[key] !== undefined) {
      updates[key] = input[key];
    }
  }

  const history: Record<string, string>[] = [];
  if (input.status && input.status !== latest.status) {
    history.push({
      type: "status",
      from: latest.status,
      to: input.status,
      actor: "agent",
      note: "Status updated"
    });
  }

  const updated = await Ticket.findOneAndUpdate(
    { _id: id, version: input.version },
    {
      $set: updates,
      $inc: { version: 1 },
      ...(history.length ? { $push: { history: { $each: history } } } : {})
    },
    { new: true, runValidators: true }
  ).populate(populateAgent);

  if (!updated) {
    const current = await findLatestOr404(id);
    throw new HttpError(409, "Version conflict", { latest: serializeTicket(current) });
  }

  if (input.status === "Resolved" || input.status === "Closed") {
    await promoteQueuedTickets();
  }

  return getTicket(id);
}

export async function deleteTicket(id: string) {
  const deleted = await Ticket.findByIdAndDelete(id);
  if (!deleted) {
    throw new HttpError(404, "Ticket not found");
  }
  await promoteQueuedTickets();
}

export async function addComment(id: string, input: CommentInput) {
  const latest = await findLatestOr404(id);
  if (latest.status === "Closed") {
    throw new HttpError(400, "Cannot add comments to Closed tickets");
  }

  const updated = await Ticket.findOneAndUpdate(
    { _id: id, status: { $ne: "Closed" } },
    {
      $push: {
        comments: input,
        history: {
          type: "comment",
          actor: input.author,
          note: "Comment added"
        }
      },
      $inc: { version: 1 }
    },
    { new: true, runValidators: true }
  ).populate(populateAgent);

  if (!updated) {
    throw new HttpError(400, "Cannot add comments to Closed tickets");
  }

  return serializeTicket(updated);
}

export async function getStats() {
  await applySlaEscalation();

  const [stats] = await Ticket.aggregate([
    {
      $facet: {
        byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: "$priority", count: { $sum: 1 } } }],
        totals: [
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              open: { $sum: { $cond: [{ $eq: ["$status", "Open"] }, 1, 0] } },
              queued: { $sum: { $cond: [{ $eq: ["$status", "Queued"] }, 1, 0] } },
              active: {
                $sum: {
                  $cond: [{ $in: ["$status", ["Open", "In Progress"]] }, 1, 0]
                }
              },
              resolved: { $sum: { $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0] } },
              closed: { $sum: { $cond: [{ $eq: ["$status", "Closed"] }, 1, 0] } }
            }
          }
        ],
        agentLoads: [
          { $match: { status: { $in: ["Open", "In Progress"] }, assignedAgent: { $ne: null } } },
          { $group: { _id: "$assignedAgent", activeTickets: { $sum: 1 } } },
          {
            $lookup: {
              from: "agents",
              localField: "_id",
              foreignField: "_id",
              as: "agent"
            }
          },
          { $unwind: "$agent" },
          {
            $project: {
              _id: 0,
              agentId: "$_id",
              name: "$agent.name",
              maxLoad: "$agent.maxLoad",
              activeTickets: 1,
              loadPercentage: { $divide: ["$activeTickets", "$agent.maxLoad"] }
            }
          },
          { $sort: { loadPercentage: 1, activeTickets: 1, name: 1 } }
        ]
      }
    }
  ]);

  return {
    totals: stats?.totals?.[0] ?? {
      total: 0,
      open: 0,
      queued: 0,
      active: 0,
      resolved: 0,
      closed: 0
    },
    byStatus: stats?.byStatus ?? [],
    byPriority: stats?.byPriority ?? [],
    agentLoads: stats?.agentLoads ?? []
  };
}
