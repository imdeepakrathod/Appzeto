import clsx from "clsx";
import { useEffect, useMemo, useState } from "react";
import type { Ticket } from "../types/ticket";

function formatMs(ms: number) {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

export function SlaBadge({ ticket, withCountdown = false }: { ticket: Ticket; withCountdown?: boolean }) {
  const dueAtMs = useMemo(() => new Date(ticket.sla.dueAt).getTime(), [ticket.sla.dueAt]);
  const [remaining, setRemaining] = useState(Math.max(0, dueAtMs - Date.now()));

  useEffect(() => {
    const handle = window.setInterval(() => {
      setRemaining(Math.max(0, dueAtMs - Date.now()));
    }, 1000);
    return () => window.clearInterval(handle);
  }, [dueAtMs]);

  const breached = remaining === 0 || ticket.sla.state === "breached";
  const state = breached ? "breached" : ticket.sla.state;

  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-md border px-2 py-1 text-xs font-semibold uppercase",
        state === "ok" && "border-emerald-200 bg-emerald-50 text-emerald-800",
        state === "at_risk" && "border-amber-200 bg-amber-50 text-amber-800",
        state === "breached" && "border-red-200 bg-red-50 text-red-800"
      )}
    >
      {state}
      {withCountdown && <span className="ml-2 normal-case">{breached ? "0h 0m" : formatMs(remaining)}</span>}
    </span>
  );
}
