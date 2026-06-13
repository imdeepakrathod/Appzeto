import { z } from "zod";
import { categories, priorities } from "../types/ticket";

export const ticketFormSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000),
  category: z.enum(categories),
  priority: z.enum(priorities)
});

export type TicketFormValues = z.infer<typeof ticketFormSchema>;
