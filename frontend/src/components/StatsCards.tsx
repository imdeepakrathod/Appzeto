import { Activity, CheckCircle2, Clock3, Inbox, Users } from "lucide-react";
import type { TicketStats } from "../types/ticket";

type Props = {
  stats?: TicketStats;
  isLoading: boolean;
};

const cards = [
  { key: "total", label: "Total", icon: Inbox },
  { key: "active", label: "Active", icon: Activity },
  { key: "queued", label: "Queued", icon: Clock3 },
  { key: "closed", label: "Closed", icon: CheckCircle2 }
] as const;

export function StatsCards({ stats, isLoading }: Props) {
  return (
    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(({ key, label, icon: Icon }) => (
        <div key={key} className="rounded-md border border-line bg-panel p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">{label}</span>
            <Icon className="h-4 w-4 text-accent" />
          </div>
          <div className="mt-3 text-3xl font-semibold">
            {isLoading ? "..." : (stats?.totals[key] ?? 0)}
          </div>
        </div>
      ))}
      <div className="rounded-md border border-line bg-panel p-4 shadow-soft sm:col-span-2 lg:col-span-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Users className="h-4 w-4 text-accent" />
          Agent Load
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {(stats?.agentLoads ?? []).map((agent) => (
            <div key={agent.agentId} className="rounded-md border border-line bg-white p-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{agent.name}</span>
                <span className="text-slate-600">
                  {agent.activeTickets}/{agent.maxLoad}
                </span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-[#dfe8e2]">
                <div
                  className="h-2 rounded-full bg-accent"
                  style={{ width: `${Math.min(100, agent.loadPercentage * 100)}%` }}
                />
              </div>
            </div>
          ))}
          {!stats?.agentLoads?.length && (
            <div className="rounded-md border border-dashed border-line bg-white p-3 text-sm text-slate-500">
              No active assignments yet.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
