import { Schema, model, InferSchemaType } from "mongoose";

const agentSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    maxLoad: { type: Number, required: true, min: 1 }
  },
  { timestamps: true }
);

export type AgentDocument = InferSchemaType<typeof agentSchema> & { _id: unknown };
export const Agent = model("Agent", agentSchema);
