import { Link } from "react-router-dom";
import { Calendar, UserRound } from "lucide-react";
import clsx from "clsx";
import type { Ticket } from "../types/ticket";
import { SlaBadge } from "./SlaBadge";

export function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <Link
      to={`/tickets/${ticket._id}`}
      className="focus-ring block rounded-md border border-line bg-panel p-4 shadow-soft hover:border-accent"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={clsx(
                "rounded-md px-2 py-1 text-xs font-semibold",
                ticket.priority === "Critical" && "bg-red-100 text-red-800",
                ticket.priority === "High" && "bg-orange-100 text-orange-800",
                ticket.priority === "Medium" && "bg-cyan-100 text-cyan-800",
                ticket.priority === "Low" && "bg-slate-100 text-slate-700"
              )}
            >
              {ticket.priority}
            </span>
            <span className="rounded-md bg-[#dfe8e2] px-2 py-1 text-xs font-semibold text-slate-700">
              {ticket.status}
            </span>
            <SlaBadge ticket={ticket} />
          </div>
          <h2 className="mt-3 truncate text-lg font-semibold">{ticket.title}</h2>
          <p className="mt-1 line-clamp-2 text-sm text-slate-600">{ticket.description}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 text-sm text-slate-600 sm:items-end">
          <span className="inline-flex items-center gap-1">
            <UserRound className="h-4 w-4" />
            {ticket.assignedAgent?.name ?? "Unassigned"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {new Date(ticket.createdAt).toLocaleDateString()}
          </span>
          <span>v{ticket.version}</span>
        </div>
      </div>
    </Link>
  );
}
