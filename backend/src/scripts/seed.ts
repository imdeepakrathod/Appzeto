import "dotenv/config";
import { connectDb } from "../config/db.js";
import { Agent } from "../models/Agent.js";

const agents = [
  { name: "Riya", maxLoad: 3 },
  { name: "Karan", maxLoad: 4 },
  { name: "Dev", maxLoad: 5 }
];

async function seed() {
  await connectDb();

  for (const agent of agents) {
    await Agent.updateOne({ name: agent.name }, { $set: agent }, { upsert: true });
  }

  console.log("Seeded agents:", agents.map((agent) => `${agent.name}(${agent.maxLoad})`).join(", "));
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed", error);
  process.exit(1);
});
