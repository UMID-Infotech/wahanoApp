// wahano-insurance/server/seed/retryLawyeredSync.ts
//
// Manual script: sends to Lawyered the paid applications whose automatic sync did not succeed
// (Lawyered was down, the keys were wrong, a plan was not mapped yet, ...). It is NOT run by
// server.ts — run it from the project root:
//
//   npx tsx server/seed/retryLawyeredSync.ts --dry-run   (preview only, sends nothing)
//   npx tsx server/seed/retryLawyeredSync.ts             (retries "failed" / "pending" / "skipped")
//   npx tsx server/seed/retryLawyeredSync.ts --all       (ALSO applications made before this
//                                                         feature existed, i.e. with no sync info)
//
// Safe to re-run: an application that is already synced is never sent again.
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import InsuranceApplication from "../models/InsuranceApplication.js";
import { syncApplicationToLawyered } from "../services/lawyeredService.js";
const DRY_RUN = process.argv.includes("--dry-run");
const INCLUDE_OLD = process.argv.includes("--all");
const run = async () => {
    await connectDB();
    const statuses = ["failed", "pending", "skipped"];
    const applications = await InsuranceApplication.find({
        status: "confirmed",
        $or: [
            { "lawyered.status": { $in: statuses } },
            ...(INCLUDE_OLD ? [{ "lawyered.status": { $exists: false } }] : []),
        ],
    }).sort({ createdAt: 1 });
    console.log(`${applications.length} application(s) to send to Lawyered.${DRY_RUN ? " (dry run)" : ""}`);
    const totals = { synced: 0, failed: 0, skipped: 0, ignored: 0 };
    for (const application of applications) {
        const label = `${application.applicationNumber} (${application.driver.email})`;
        if (DRY_RUN) {
            console.log(`Would send: ${label} — last status: ${application.lawyered?.status ?? "none"}`);
            continue;
        }
        const result = await syncApplicationToLawyered(application._id);
        totals[result] += 1;
        console.log(`${result.toUpperCase()}: ${label}`);
    }
    if (!DRY_RUN) {
        console.log(`Done. synced: ${totals.synced}, failed: ${totals.failed}, skipped: ${totals.skipped}, ignored: ${totals.ignored}`);
    }
    await mongoose.disconnect();
};
run().catch(async (error) => {
    console.error("Retry Lawyered sync error:", error);
    await mongoose.disconnect().catch(() => undefined);
    process.exit(1);
});
//# sourceMappingURL=retryLawyeredSync.js.map