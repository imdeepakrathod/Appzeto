import { Ticket, TicketDocument } from "../models/Ticket.js";
import {
  ACTIVE_STATUSES,
  PRIORITY_ESCALATION,
  Priority,
  SLA_HOURS
} from "../utils/constants.js";

export type SlaState = "ok" | "at_risk" | "breached";

export function getSla(ticket: Pick<TicketDocument, "createdAt" | "priority">) {
  const limitMs = SLA_HOURS[ticket.priority as Priority] * 60 * 60 * 1000;
  const dueAt = new Date(ticket.createdAt.getTime() + limitMs);
  const remainingMs = dueAt.getTime() - Date.now();
  const state: SlaState =
    remainingMs <= 0 ? "breached" : remainingMs <= limitMs * 0.25 ? "at_risk" : "ok";

  return {
    state,
    dueAt,
    remainingMs: Math.max(0, remainingMs)
  };
}

export function serializeTicket(ticket: any) {
  const raw = typeof ticket.toObject === "function" ? ticket.toObject() : ticket;
  const sla = getSla({
    createdAt: new Date(raw.createdAt),
    priority: raw.priority
  } as TicketDocument);

  return {
    ...raw,
    sla
  };
}

export async function applySlaEscalation(ticketId?: string) {
  const filter: Record<string, unknown> = {
    status: { $in: ACTIVE_STATUSES },
    slaEscalated: false,
    priority: { $ne: "Critical" }
  };

  if (ticketId) {
    filter._id = ticketId;
  }

  const candidates = await Ticket.find(filter);
  let changed = 0;

  for (const ticket of candidates) {
    const sla = getSla(ticket);
    const nextPriority = PRIORITY_ESCALATION[ticket.priority as Priority];

    if (sla.state === "breached" && nextPriority) {
      ticket.history.push({
        type: "sla",
        from: ticket.priority,
        to: nextPriority,
        actor: "system",
        note: "SLA breached; priority increased once"
      });
      ticket.priority = nextPriority;
      ticket.slaEscalated = true;
      ticket.version += 1;
      await ticket.save();
      changed += 1;
    }
  }

  return changed;
}
