import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { env } from "./config/env.js";
import connectDB from "./config/db.js";
import { settings } from "./modules/notifications/settings.js";
import { flushActivity } from "./modules/notifications/worker.js";
import { smtpChannel, processOne } from "./modules/notifications/email.js";
import { renewalAlerts } from "./modules/notifications/renewals.js";
import { syncDriverEvents } from "./modules/notifications/driverEvents.js";
import {
  getLawyeredConfigStatus,
  retryLawyeredSyncs,
} from "./integrations/lawyered/lawyeredService.js";

async function run() {
  const task = process.argv[2] ?? "email";
  if (
    !env.isProduction ||
    env.jobs !== "cron" ||
    !["email", "renewals", "lawyered", "inbox", "payments"].includes(task)
  )
    throw new Error("Check cron mode and task");
  await connectDB();
  const locks = mongoose.connection.collection<{
    _id: string;
    owner: string;
    until: Date;
  }>("wahanoJobLocks");
  const owner = randomUUID();
  try {
    await locks.updateOne(
      { _id: task, until: { $lte: new Date() } },
      { $set: { owner, until: new Date(Date.now() + 31 * 60000) } },
      { upsert: true },
    );
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      console.info("Job already running", task);
      return;
    }
    throw error;
  }
  try {
    if (task === "payments") {
      const { sweep } = await import("./modules/finance/recovery.js");
      await sweep();
      return;
    }
    if (task === "inbox") {
      await syncDriverEvents();
      return;
    }
    if (task === "lawyered") {
      if (!getLawyeredConfigStatus().configured)
        throw new Error("Missing configuration");
      const result = await retryLawyeredSyncs({ automatic: true, limit: 10 });
      console.info(
        "Lawyered retry counts",
        result.found,
        result.synced,
        result.failed,
      );
      return;
    }
    if (settings.mode !== "smtp") throw new Error("Missing configuration");
    const channel = smtpChannel(settings);
    if (task === "renewals") {
      await renewalAlerts(channel);
      return;
    }
    await flushActivity(channel);
    let count = 0;
    while (count < 20 && (await processOne(channel))) count++;
    console.info("Processed email jobs", count);
  } finally {
    await locks.deleteOne({ _id: task, owner });
  }
}
run()
  .catch(() => {
    console.error(
      "Scheduled task failed. Check mode, task and integration configuration.",
    );
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
