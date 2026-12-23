import { app } from "./app";
import { connectDB } from "./database/db";
import { env } from "./utils/envVariables";
import "./database/cron";

await connectDB();
app.listen({ port: Number(env.be.appPort) });
console.log("Server is up");
