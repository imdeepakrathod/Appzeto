import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateObjectId } from "../middleware/validateObjectId.js";
import {
  addCommentHandler,
  createTicketHandler,
  deleteTicketHandler,
  getTicketHandler,
  listTicketsHandler,
  statsHandler,
  updateStatusHandler,
  updateTicketHandler
} from "../controllers/ticketController.js";

export const ticketRouter = Router();

ticketRouter.get("/stats", asyncHandler(statsHandler));
ticketRouter.get("/", asyncHandler(listTicketsHandler));
ticketRouter.post("/", asyncHandler(createTicketHandler));
ticketRouter.get("/:id", validateObjectId, asyncHandler(getTicketHandler));
ticketRouter.patch("/:id", validateObjectId, asyncHandler(updateTicketHandler));
ticketRouter.patch("/:id/status", validateObjectId, asyncHandler(updateStatusHandler));
ticketRouter.delete("/:id", validateObjectId, asyncHandler(deleteTicketHandler));
ticketRouter.post("/:id/comments", validateObjectId, asyncHandler(addCommentHandler));
