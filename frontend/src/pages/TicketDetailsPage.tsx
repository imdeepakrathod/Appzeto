import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, MessageSquarePlus, Save, Trash2, UserRound } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ConflictModal } from "../components/ConflictModal";
import { SlaBadge } from "../components/SlaBadge";
import { ticketKeys, useTicket } from "../hooks/useTickets";
import { getConflict, getErrorMessage, ticketApi } from "../services/api";
import { useToastStore } from "../store/toastStore";
import { statuses, type Ticket, type TicketStatus } from "../types/ticket";

type ConflictState = {
  latest: Ticket;
  mine: { status: TicketStatus; version: number };
};

export function TicketDetailsPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const pushToast = useToastStore((state) => state.push);
  const ticketQuery = useTicket(id);
  const [commentAuthor, setCommentAuthor] = useState("Support");
  const [commentMessage, setCommentMessage] = useState("");
  const [conflict, setConflict] = useState<ConflictState | null>(null);

  const statusMutation = useMutation({
    mutationFn: ({ status, version }: { status: TicketStatus; version: number }) =>
      ticketApi.updateStatus(id, { status, version }),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ticketKeys.detail(id) });
      const previous = queryClient.getQueryData<Ticket>(ticketKeys.detail(id));
      if (previous) {
        queryClient.setQueryData<Ticket>(ticketKeys.detail(id), {
          ...previous,
          status: variables.status,
          version: previous.version + 1,
          updatedAt: new Date().toISOString()
        });
      }
      return { previous, mine: variables };
    },
    onError: (error, variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(ticketKeys.detail(id), context.previous);
      }

      const conflictPayload = getConflict(error);
      if (conflictPayload) {
        setConflict({
          latest: conflictPayload.latest,
          mine: { status: variables.status, version: variables.version }
        });
        return;
      }

      pushToast({ message: getErrorMessage(error), tone: "error" });
    },
    onSuccess: (ticket) => {
      queryClient.setQueryData(ticketKeys.detail(id), ticket);
      pushToast({ message: "Status updated", tone: "success" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ticketKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ticketKeys.stats() });
    }
  });

  const commentMutation = useMutation({
    mutationFn: () => ticketApi.addComment(id, { author: commentAuthor, message: commentMessage }),
    onSuccess: (ticket) => {
      queryClient.setQueryData(ticketKeys.detail(id), ticket);
      queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
      setCommentMessage("");
      pushToast({ message: "Comment added", tone: "success" });
    },
    onError: (error) => pushToast({ message: getErrorMessage(error), tone: "error" })
  });

  const deleteMutation = useMutation({
    mutationFn: () => ticketApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ticketKeys.all });
      pushToast({ message: "Ticket deleted", tone: "success" });
      navigate("/");
    },
    onError: (error) => pushToast({ message: getErrorMessage(error), tone: "error" })
  });

  const ticket = ticketQuery.data;

  function submitComment(event: FormEvent) {
    event.preventDefault();
    if (!commentMessage.trim()) return;
    commentMutation.mutate();
  }

  if (ticketQuery.isLoading) {
    return <div className="rounded-md border border-line bg-panel p-6">Loading...</div>;
  }

  if (!ticket) {
    return <div className="rounded-md border border-line bg-panel p-6">Ticket not found.</div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <Link to="/" className="focus-ring inline-flex items-center gap-2 rounded-md px-2 py-1 text-sm text-slate-600">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <button
          type="button"
          onClick={() => deleteMutation.mutate()}
          className="focus-ring inline-flex w-fit items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-800 hover:bg-red-100"
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </button>
      </div>

      <section className="rounded-md border border-line bg-panel p-5 shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-md bg-[#dfe8e2] px-2 py-1 text-xs font-semibold">{ticket.category}</span>
              <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold">{ticket.priority}</span>
              <SlaBadge ticket={ticket} withCountdown />
            </div>
            <h1 className="mt-4 text-2xl font-semibold">{ticket.title}</h1>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{ticket.description}</p>
          </div>
          <div className="grid min-w-[240px] gap-3 rounded-md border border-line bg-white p-4">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <UserRound className="h-4 w-4 text-accent" />
              {ticket.assignedAgent?.name ?? "Unassigned"}
            </div>
            <div className="text-sm text-slate-600">Version v{ticket.version}</div>
            <label className="grid gap-1 text-sm font-medium">
              Status
              <select
                value={ticket.status}
                disabled={statusMutation.isPending || ticket.status === "Closed"}
                onChange={(event) =>
                  statusMutation.mutate({
                    status: event.target.value as TicketStatus,
                    version: ticket.version
                  })
                }
                className="focus-ring rounded-md border border-line px-3 py-2 font-normal"
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <section className="rounded-md border border-line bg-panel p-5 shadow-soft">
          <h2 className="text-lg font-semibold">Comments</h2>
          <div className="mt-4 space-y-3">
            {ticket.comments.map((comment) => (
              <article key={comment._id} className="rounded-md border border-line bg-white p-3">
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-semibold">{comment.author}</span>
                  <span className="text-slate-500">{new Date(comment.createdAt).toLocaleString()}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{comment.message}</p>
              </article>
            ))}
            {!ticket.comments.length && <p className="text-sm text-slate-500">No comments yet.</p>}
          </div>

          <form onSubmit={submitComment} className="mt-5 grid gap-3 border-t border-line pt-4">
            <input
              value={commentAuthor}
              onChange={(event) => setCommentAuthor(event.target.value)}
              disabled={ticket.status === "Closed"}
              className="focus-ring rounded-md border border-line px-3 py-2 text-sm"
              placeholder="Author"
            />
            <textarea
              value={commentMessage}
              onChange={(event) => setCommentMessage(event.target.value)}
              disabled={ticket.status === "Closed"}
              rows={4}
              className="focus-ring rounded-md border border-line px-3 py-2 text-sm"
              placeholder={ticket.status === "Closed" ? "Closed tickets do not accept comments" : "Add a comment"}
            />
            <button
              type="submit"
              disabled={ticket.status === "Closed" || commentMutation.isPending}
              className="focus-ring inline-flex w-fit items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              <MessageSquarePlus className="h-4 w-4" />
              Add comment
            </button>
          </form>
        </section>

        <section className="rounded-md border border-line bg-panel p-5 shadow-soft">
          <h2 className="text-lg font-semibold">Timeline</h2>
          <ol className="mt-4 space-y-3">
            {[...ticket.history].reverse().map((entry) => (
              <li key={entry._id} className="rounded-md border border-line bg-white p-3">
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-semibold capitalize">{entry.type}</span>
                  <span className="text-slate-500">{new Date(entry.createdAt).toLocaleString()}</span>
                </div>
                <div className="mt-1 text-sm text-slate-700">
                  {entry.from && entry.to ? `${entry.from} -> ${entry.to}` : entry.to ?? entry.note}
                </div>
                {entry.note && <div className="mt-1 text-xs text-slate-500">{entry.note}</div>}
              </li>
            ))}
          </ol>
        </section>
      </div>

      {conflict && (
        <ConflictModal
          latest={conflict.latest}
          mine={conflict.mine}
          onTakeTheirs={() => {
            queryClient.setQueryData(ticketKeys.detail(id), conflict.latest);
            setConflict(null);
          }}
          onRetryMine={() => {
            const mine = conflict.mine.status;
            const serverVersion = conflict.latest.version;
            queryClient.setQueryData(ticketKeys.detail(id), conflict.latest);
            setConflict(null);
            statusMutation.mutate({ status: mine, version: serverVersion });
          }}
        />
      )}
    </div>
  );
}
