import axios, { AxiosError } from "axios";
import type {
  ConflictPayload,
  CreateTicketPayload,
  PaginatedTickets,
  Ticket,
  TicketListParams,
  TicketStats,
  UpdateTicketPayload
} from "../types/ticket";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json"
  }
});

function cleanParams(params: TicketListParams) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== "")
  );
}

export const ticketApi = {
  list: async (params: TicketListParams) => {
    const { data } = await api.get<PaginatedTickets>("/tickets", { params: cleanParams(params) });
    return data;
  },
  stats: async () => {
    const { data } = await api.get<TicketStats>("/tickets/stats");
    return data;
  },
  get: async (id: string) => {
    const { data } = await api.get<Ticket>(`/tickets/${id}`);
    return data;
  },
  create: async (payload: CreateTicketPayload) => {
    const { data } = await api.post<Ticket>("/tickets", payload);
    return data;
  },
  update: async (id: string, payload: UpdateTicketPayload) => {
    const { data } = await api.patch<Ticket>(`/tickets/${id}`, payload);
    return data;
  },
  updateStatus: async (id: string, payload: Pick<UpdateTicketPayload, "status" | "version">) => {
    const { data } = await api.patch<Ticket>(`/tickets/${id}/status`, payload);
    return data;
  },
  addComment: async (id: string, payload: { author: string; message: string }) => {
    const { data } = await api.post<Ticket>(`/tickets/${id}/comments`, payload);
    return data;
  },
  remove: async (id: string) => {
    await api.delete(`/tickets/${id}`);
  }
};

export function getConflict(error: unknown): ConflictPayload | null {
  const axiosError = error as AxiosError<{ details?: ConflictPayload }>;
  if (axiosError.response?.status === 409 && axiosError.response.data?.details?.latest) {
    return axiosError.response.data.details;
  }
  return null;
}

export function getErrorMessage(error: unknown) {
  const axiosError = error as AxiosError<{ message?: string }>;
  return axiosError.response?.data?.message ?? axiosError.message ?? "Something went wrong";
}
