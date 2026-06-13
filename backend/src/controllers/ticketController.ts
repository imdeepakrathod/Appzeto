import type { Request, Response } from "express";
import {
  commentSchema,
  createTicketSchema,
  listQuerySchema,
  statusPatchSchema,
  updateTicketSchema
} from "../utils/validators.js";
import {
  addComment,
  createTicket,
  deleteTicket,
  getStats,
  getTicket,
  listTickets,
  updateTicket
} from "../services/ticketService.js";

function ticketId(req: Request) {
  return String(req.params.id);
}

export async function createTicketHandler(req: Request, res: Response) {
  const input = createTicketSchema.parse(req.body);
  const ticket = await createTicket(input);
  res.status(201).json(ticket);
}

export async function listTicketsHandler(req: Request, res: Response) {
  const query = listQuerySchema.parse(req.query);
  const result = await listTickets(query);
  res.json(result);
}

export async function getTicketHandler(req: Request, res: Response) {
  const ticket = await getTicket(ticketId(req));
  res.json(ticket);
}

export async function updateTicketHandler(req: Request, res: Response) {
  const input = updateTicketSchema.parse(req.body);
  const ticket = await updateTicket(ticketId(req), input);
  res.json(ticket);
}

export async function updateStatusHandler(req: Request, res: Response) {
  const input = statusPatchSchema.parse(req.body);
  const ticket = await updateTicket(ticketId(req), input);
  res.json(ticket);
}

export async function deleteTicketHandler(req: Request, res: Response) {
  await deleteTicket(ticketId(req));
  res.status(204).send();
}

export async function addCommentHandler(req: Request, res: Response) {
  const input = commentSchema.parse(req.body);
  const ticket = await addComment(ticketId(req), input);
  res.status(201).json(ticket);
}

export async function statsHandler(_req: Request, res: Response) {
  const stats = await getStats();
  res.json(stats);
}
