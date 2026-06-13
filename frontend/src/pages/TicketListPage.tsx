import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FilterBar } from "../components/FilterBar";
import { StatsCards } from "../components/StatsCards";
import { TicketCard } from "../components/TicketCard";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useTicketList, useTicketStats } from "../hooks/useTickets";
import { useToastStore } from "../store/toastStore";
import type { Priority, TicketListParams, TicketStatus } from "../types/ticket";

export function TicketListPage() {
  const [status, setStatus] = useState<TicketStatus | "">("");
  const [priority, setPriority] = useState<Priority | "">("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);
  const pushToast = useToastStore((state) => state.push);
  const seenVersions = useRef<Map<string, number> | null>(null);

  const params: TicketListParams = useMemo(
    () => ({
      status,
      priority,
      search: debouncedSearch,
      sort,
      page,
      limit: 8
    }),
    [debouncedSearch, page, priority, sort, status]
  );

  const ticketsQuery = useTicketList(params);
  const statsQuery = useTicketStats();

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, priority, sort, status]);

  useEffect(() => {
    if (!ticketsQuery.data?.data) return;

    const next = new Map(ticketsQuery.data.data.map((ticket) => [ticket._id, ticket.version]));
    if (seenVersions.current) {
      let updated = 0;
      for (const [id, version] of next) {
        const previous = seenVersions.current.get(id);
        if (previous !== undefined && previous !== version) updated += 1;
      }
      if (updated > 0) {
        pushToast({ message: `${updated} ticket${updated === 1 ? "" : "s"} updated`, tone: "info" });
      }
    }
    seenVersions.current = next;
  }, [pushToast, ticketsQuery.data]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold">Tickets</h1>
          <p className="mt-1 text-sm text-slate-600">Live operational queue</p>
        </div>
      </div>

      <StatsCards stats={statsQuery.data} isLoading={statsQuery.isLoading} />

      <FilterBar
        status={status}
        priority={priority}
        search={search}
        sort={sort}
        onStatus={setStatus}
        onPriority={setPriority}
        onSearch={setSearch}
        onSort={setSort}
      />

      <section className="space-y-3">
        {ticketsQuery.isLoading && <div className="rounded-md border border-line bg-panel p-6">Loading...</div>}
        {ticketsQuery.data?.data.map((ticket) => <TicketCard key={ticket._id} ticket={ticket} />)}
        {ticketsQuery.data?.data.length === 0 && (
          <div className="rounded-md border border-line bg-panel p-8 text-center text-slate-600">
            No tickets match the current filters.
          </div>
        )}
      </section>

      {ticketsQuery.data && (
        <div className="flex items-center justify-between rounded-md border border-line bg-panel p-3">
          <span className="text-sm text-slate-600">
            Page {ticketsQuery.data.page} of {ticketsQuery.data.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="focus-ring rounded-md border border-line bg-white p-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next page"
              disabled={page >= ticketsQuery.data.totalPages}
              onClick={() => setPage((value) => value + 1)}
              className="focus-ring rounded-md border border-line bg-white p-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
