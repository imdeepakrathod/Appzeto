import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ticketApi } from "../services/api";
import type { CreateTicketPayload, TicketListParams, UpdateTicketPayload } from "../types/ticket";

export const ticketKeys = {
  all: ["tickets"] as const,
  lists: () => [...ticketKeys.all, "list"] as const,
  list: (params: TicketListParams) => [...ticketKeys.lists(), params] as const,
  detail: (id: string) => [...ticketKeys.all, "detail", id] as const,
  stats: () => [...ticketKeys.all, "stats"] as const
};

export function useTicketList(params: TicketListParams) {
  return useQuery({
    queryKey: ticketKeys.list(params),
    queryFn: () => ticketApi.list(params),
    refetchInterval: 5000,
    placeholderData: (previous) => previous
  });
}

export function useTicketStats() {
  return useQuery({
    queryKey: ticketKeys.stats(),
    queryFn: ticketApi.stats,
    refetchInterval: 5000
  });
}

export function useTicket(id: string) {
  return useQuery({
    queryKey: ticketKeys.detail(id),
    queryFn: () => ticketApi.get(id),
    refetchInterval: 5000,
    enabled: Boolean(id)
  });
}

export function useCreateTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTicketPayload) => ticketApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ticketKeys.all });
    }
  });
}

export function useUpdateTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTicketPayload }) =>
      ticketApi.update(id, payload),
    onSuccess: (ticket) => {
      queryClient.setQueryData(ticketKeys.detail(ticket._id), ticket);
      queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ticketKeys.stats() });
    }
  });
}
