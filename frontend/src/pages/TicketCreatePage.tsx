import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useCreateTicket } from "../hooks/useTickets";
import { getErrorMessage } from "../services/api";
import { useToastStore } from "../store/toastStore";
import { categories, priorities } from "../types/ticket";
import { ticketFormSchema, type TicketFormValues } from "../utils/schema";

export function TicketCreatePage() {
  const navigate = useNavigate();
  const createTicket = useCreateTicket();
  const pushToast = useToastStore((state) => state.push);
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<TicketFormValues>({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: {
      category: "Bug",
      priority: "Medium"
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const ticket = await createTicket.mutateAsync(values);
      pushToast({ message: "Ticket created", tone: "success" });
      navigate(`/tickets/${ticket._id}`);
    } catch (error) {
      pushToast({ message: getErrorMessage(error), tone: "error" });
    }
  });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/" className="focus-ring inline-flex items-center gap-2 rounded-md px-2 py-1 text-sm text-slate-600">
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>
      <form onSubmit={onSubmit} className="rounded-md border border-line bg-panel p-5 shadow-soft">
        <h1 className="text-2xl font-semibold">New Ticket</h1>
        <div className="mt-5 grid gap-4">
          <label className="grid gap-1">
            <span className="text-sm font-medium">Title</span>
            <input className="focus-ring rounded-md border border-line px-3 py-2" {...register("title")} />
            {errors.title && <span className="text-sm text-danger">{errors.title.message}</span>}
          </label>

          <label className="grid gap-1">
            <span className="text-sm font-medium">Description</span>
            <textarea
              rows={6}
              className="focus-ring rounded-md border border-line px-3 py-2"
              {...register("description")}
            />
            {errors.description && <span className="text-sm text-danger">{errors.description.message}</span>}
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1">
              <span className="text-sm font-medium">Category</span>
              <select className="focus-ring rounded-md border border-line px-3 py-2" {...register("category")}>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1">
              <span className="text-sm font-medium">Priority</span>
              <select className="focus-ring rounded-md border border-line px-3 py-2" {...register("priority")}>
                {priorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={createTicket.isPending}
            className="focus-ring inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            Create
          </button>
        </div>
      </form>
    </div>
  );
}
