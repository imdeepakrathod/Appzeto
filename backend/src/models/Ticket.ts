import { Schema, model, InferSchemaType, Types } from "mongoose";
import { CATEGORIES, PRIORITIES, STATUSES } from "../utils/constants.js";

const commentSchema = new Schema(
  {
    author: { type: String, required: true, trim: true, maxlength: 80 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const historySchema = new Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ["created", "assigned", "status", "comment", "sla", "updated"]
    },
    from: { type: String },
    to: { type: String },
    actor: { type: String, default: "system", trim: true },
    note: { type: String, trim: true },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const ticketSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
    category: { type: String, required: true, enum: CATEGORIES },
    priority: { type: String, required: true, enum: PRIORITIES },
    status: { type: String, required: true, enum: STATUSES, default: "Open" },
    version: { type: Number, required: true, default: 1 },
    assignedAgent: { type: Schema.Types.ObjectId, ref: "Agent", default: null },
    comments: { type: [commentSchema], default: [] },
    history: { type: [historySchema], default: [] },
    slaEscalated: { type: Boolean, default: false }
  },
  { timestamps: true }
);

ticketSchema.index({ title: "text", description: "text" });
ticketSchema.index({ status: 1, priority: 1, createdAt: -1 });
ticketSchema.index({ assignedAgent: 1, status: 1 });

export type TicketDocument = InferSchemaType<typeof ticketSchema> & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export const Ticket = model("Ticket", ticketSchema);
