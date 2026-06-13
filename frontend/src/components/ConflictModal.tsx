import type { Ticket, TicketStatus } from "../types/ticket";

type Props = {
  latest: Ticket;
  mine: { status: TicketStatus; version: number };
  onTakeTheirs: () => void;
  onRetryMine: () => void;
};

export function ConflictModal({ latest, mine, onTakeTheirs, onRetryMine }: Props) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/35 px-4">
      <div className="w-full max-w-lg rounded-md border border-line bg-panel p-5 shadow-soft">
        <h2 className="text-xl font-semibold">This ticket was changed by someone else</h2>
        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-md border border-line bg-white p-3">
            <div className="text-slate-500">Client version</div>
            <div className="mt-1 text-lg font-semibold">v{mine.version}</div>
            <div className="mt-2 text-slate-700">Wanted status: {mine.status}</div>
          </div>
          <div className="rounded-md border border-line bg-white p-3">
            <div className="text-slate-500">Server version</div>
            <div className="mt-1 text-lg font-semibold">v{latest.version}</div>
            <div className="mt-2 text-slate-700">Current status: {latest.status}</div>
          </div>
        </div>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onTakeTheirs}
            className="focus-ring rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold hover:bg-[#eef3ee]"
          >
            Take theirs
          </button>
          <button
            type="button"
            onClick={onRetryMine}
            className="focus-ring rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Retry mine on top
          </button>
        </div>
      </div>
    </div>
  );
}
