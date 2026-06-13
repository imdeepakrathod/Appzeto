import { Search } from "lucide-react";
import { priorities, statuses, type Priority, type TicketStatus } from "../types/ticket";

type Props = {
  status: TicketStatus | "";
  priority: Priority | "";
  search: string;
  sort: string;
  onStatus: (value: TicketStatus | "") => void;
  onPriority: (value: Priority | "") => void;
  onSearch: (value: string) => void;
  onSort: (value: string) => void;
};

export function FilterBar(props: Props) {
  return (
    <section className="flex flex-col gap-3 rounded-md border border-line bg-panel p-4 shadow-soft lg:flex-row">
      <label className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={props.search}
          onChange={(event) => props.onSearch(event.target.value)}
          placeholder="Search tickets"
          className="focus-ring h-10 w-full rounded-md border border-line bg-white pl-9 pr-3 text-sm"
        />
      </label>
      <select
        value={props.status}
        onChange={(event) => props.onStatus(event.target.value as TicketStatus | "")}
        className="focus-ring h-10 rounded-md border border-line bg-white px-3 text-sm"
        aria-label="Status filter"
      >
        <option value="">All statuses</option>
        {statuses.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
      <select
        value={props.priority}
        onChange={(event) => props.onPriority(event.target.value as Priority | "")}
        className="focus-ring h-10 rounded-md border border-line bg-white px-3 text-sm"
        aria-label="Priority filter"
      >
        <option value="">All priorities</option>
        {priorities.map((priority) => (
          <option key={priority} value={priority}>
            {priority}
          </option>
        ))}
      </select>
      <select
        value={props.sort}
        onChange={(event) => props.onSort(event.target.value)}
        className="focus-ring h-10 rounded-md border border-line bg-white px-3 text-sm"
        aria-label="Sort tickets"
      >
        <option value="createdAt:desc">Newest</option>
        <option value="createdAt:asc">Oldest</option>
        <option value="updatedAt:desc">Recently updated</option>
        <option value="priority:desc">Priority desc</option>
        <option value="priority:asc">Priority asc</option>
        <option value="status:asc">Status A-Z</option>
      </select>
    </section>
  );
}
