import "dotenv/config";
import { app } from "./app.js";
import { connectDb } from "./config/db.js";

const port = Number(process.env.PORT ?? 5000);

connectDb()
  .then(() => {
    app.listen(port, () => {
      console.log(`Helpdesk API listening on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
  });
