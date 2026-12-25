import * as Sentry from "@sentry/node";
import { CronJob } from "cron";
import {
  isListmonkConfigured,
  runListmonkSync,
} from "../services/listmonk.service";
import { env } from "../utils/envVariables";
import runBackup from "./backupToS3";

CronJob.from({
  cronTime: "0 22 * * *", // once a day at 22:00
  onTick: async () => {
    console.log(
      `[${new Date().toISOString()}] Starting scheduled backup job...`,
    );
    try {
      if (env.aws.shouldBackup) {
        await runBackup();
      } else {
        console.log("Backup skipped - shouldBackup is false");
      }
    } catch (error) {
      Sentry.captureException(error); // runBackup already logged it
    }
  },
  start: true,
  timeZone: "UTC",
});

CronJob.from({
  cronTime: "0 2 * * *", // nightly at 02:00
  onTick: async () => {
    if (!isListmonkConfigured()) {
      console.log("Listmonk sync skipped - not configured");
      return;
    }
    await runListmonkSync();
  },
  start: true,
  timeZone: "UTC",
});
