import { app } from "./app";
import { connectDB } from "./database/db";
import { env } from "./utils/envVariables";
import "./database/cron";

async function initServer() {
  try {
    await connectDB();
    app.listen({ port: Number(env.be.appPort) });
  } catch (error) {
    console.error("Error starting server:", error);
  }
}

initServer()
  .then(() => console.log("Server is up"))
  .catch(console.error);
