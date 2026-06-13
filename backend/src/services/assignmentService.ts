import { Agent } from "../models/Agent.js";
import { Ticket } from "../models/Ticket.js";
import { ACTIVE_STATUSES } from "../utils/constants.js";

export async function chooseAgent() {
  const agents = await Agent.aggregate<{
    _id: unknown;
    name: string;
    maxLoad: number;
    activeTickets: number;
    loadPercentage: number;
  }>([
    {
      $lookup: {
        from: "tickets",
        let: { agentId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ["$assignedAgent", "$$agentId"] },
              status: { $in: ACTIVE_STATUSES }
            }
          },
          { $count: "count" }
        ],
        as: "load"
      }
    },
    {
      $addFields: {
        activeTickets: { $ifNull: [{ $arrayElemAt: ["$load.count", 0] }, 0] },
        loadPercentage: {
          $divide: [{ $ifNull: [{ $arrayElemAt: ["$load.count", 0] }, 0] }, "$maxLoad"]
        }
      }
    },
    { $sort: { loadPercentage: 1, activeTickets: 1, name: 1 } }
  ]);

  const selected = agents.find((agent) => agent.activeTickets < agent.maxLoad);
  return selected ?? null;
}

export async function promoteQueuedTickets() {
  let promoted = 0;

  while (true) {
    const agent = await chooseAgent();
    if (!agent) break;

    const queuedTicket = await Ticket.findOneAndUpdate(
      { status: "Queued", assignedAgent: null },
      {
        $set: { assignedAgent: agent._id, status: "Open" },
        $inc: { version: 1 },
        $push: {
          history: {
            type: "assigned",
            to: agent.name,
            actor: "system",
            note: "Promoted from queue after agent capacity became available"
          }
        }
      },
      { new: true, sort: { createdAt: 1 } }
    );

    if (!queuedTicket) break;
    promoted += 1;
  }

  return promoted;
}
