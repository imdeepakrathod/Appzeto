export const categories = ["Bug", "Feature", "Billing", "Other"] as const;
export const priorities = ["Low", "Medium", "High", "Critical"] as const;
export const statuses = ["Open", "In Progress", "Resolved", "Closed", "Queued"] as const;

export type Category = (typeof categories)[number];
export type Priority = (typeof priorities)[number];
export type TicketStatus = (typeof statuses)[number];
export type SlaState = "ok" | "at_risk" | "breached";

export type Agent = {
  _id: string;
  name: string;
  maxLoad: number;
};

export type Comment = {
  _id: string;
  author: string;
  message: string;
  createdAt: string;
};

export type HistoryEntry = {
  _id: string;
  type: "created" | "assigned" | "status" | "comment" | "sla" | "updated";
  from?: string;
  to?: string;
  actor: string;
  note?: string;
  createdAt: string;
};

export type Ticket = {
  _id: string;
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  status: TicketStatus;
  version: number;
  assignedAgent: Agent | null;
  comments: Comment[];
  history: HistoryEntry[];
  slaEscalated: boolean;
  createdAt: string;
  updatedAt: string;
  sla: {
    state: SlaState;
    dueAt: string;
    remainingMs: number;
  };
};

export type TicketListParams = {
  status?: TicketStatus | "";
  priority?: Priority | "";
  search?: string;
  sort: string;
  page: number;
  limit: number;
};

export type PaginatedTickets = {
  data: Ticket[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type TicketStats = {
  totals: {
    total: number;
    open: number;
    queued: number;
    active: number;
    resolved: number;
    closed: number;
  };
  byStatus: Array<{ _id: TicketStatus; count: number }>;
  byPriority: Array<{ _id: Priority; count: number }>;
  agentLoads: Array<{
    agentId: string;
    name: string;
    maxLoad: number;
    activeTickets: number;
    loadPercentage: number;
  }>;
};

export type CreateTicketPayload = {
  title: string;
  description: string;
  category: Category;
  priority: Priority;
};

export type UpdateTicketPayload = Partial<CreateTicketPayload> & {
  status?: TicketStatus;
  version: number;
};

export type ConflictPayload = {
  latest: Ticket;
};
