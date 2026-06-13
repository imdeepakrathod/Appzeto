import { z } from "zod";
import { CATEGORIES, PRIORITIES, STATUSES } from "./constants.js";

export const createTicketSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(5000),
  category: z.enum(CATEGORIES),
  priority: z.enum(PRIORITIES)
});

export const updateTicketSchema = z
  .object({
    version: z.number().int().positive(),
    title: z.string().trim().min(3).max(120).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    category: z.enum(CATEGORIES).optional(),
    priority: z.enum(PRIORITIES).optional(),
    status: z.enum(STATUSES).optional()
  })
  .refine((data) => Object.keys(data).some((key) => key !== "version"), {
    message: "At least one field besides version is required"
  });

export const statusPatchSchema = z.object({
  version: z.number().int().positive(),
  status: z.enum(STATUSES)
});

export const commentSchema = z.object({
  author: z.string().trim().min(1).max(80),
  message: z.string().trim().min(1).max(2000)
});

export const listQuerySchema = z.object({
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  search: z.string().trim().max(120).optional(),
  sort: z
    .enum([
      "createdAt:desc",
      "createdAt:asc",
      "updatedAt:desc",
      "updatedAt:asc",
      "priority:desc",
      "priority:asc",
      "status:asc",
      "status:desc"
    ])
    .default("createdAt:desc"),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10)
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
export type CommentInput = z.infer<typeof commentSchema>;
export type ListQueryInput = z.infer<typeof listQuerySchema>;
