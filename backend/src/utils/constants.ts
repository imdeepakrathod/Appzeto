export const CATEGORIES = ["Bug", "Feature", "Billing", "Other"] as const;
export const PRIORITIES = ["Low", "Medium", "High", "Critical"] as const;
export const STATUSES = ["Open", "In Progress", "Resolved", "Closed", "Queued"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Priority = (typeof PRIORITIES)[number];
export type TicketStatus = (typeof STATUSES)[number];

export const ACTIVE_STATUSES: TicketStatus[] = ["Open", "In Progress"];

export const SLA_HOURS: Record<Priority, number> = {
  Critical: 2,
  High: 8,
  Medium: 24,
  Low: 72
};

export const PRIORITY_ESCALATION: Partial<Record<Priority, Priority>> = {
  Low: "Medium",
  Medium: "High",
  High: "Critical"
};

export const STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  Open: ["In Progress"],
  "In Progress": ["Resolved"],
  Resolved: ["Closed", "In Progress"],
  Closed: [],
  Queued: ["Open", "In Progress"]
};
