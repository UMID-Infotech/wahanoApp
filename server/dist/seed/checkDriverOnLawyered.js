// wahano-insurance/server/seed/checkDriverOnLawyered.ts
//
// Diagnostic script (NOT run by server.ts). Takes a REAL driver's application, builds the exact
// Register Subscriber body the website sends for that driver, prints it, sends it, and prints
// Lawyered's complete raw answer. Run from the project root:
//
//   npx tsx server/seed/checkDriverOnLawyered.ts WAH-20261031-E1E7A5
//
// Compare the answer with a subscriber that shows on the Users page (see registerTestSubscriber.ts):
//   - a visible one has  "chargedAmount": 999  in the answer
//   - if the real driver's answer differs (an error, no chargedAmount, a different message), that
//     is the reason the driver is missing on the Users page.
//
// It sends the driver's data to Lawyered STAGING again. It does not change anything in Wahano's database.
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import { env } from "../config/env.js";
import InsuranceApplication from "../models/InsuranceApplication.js";
import { buildSubscriberPayload, resolveLawyeredPlanId, } from "../services/lawyeredService.js";
const run = async () => {
    const applicationNumber = process.argv[2];
    if (!applicationNumber) {
        console.error("Usage: npx tsx server/seed/checkDriverOnLawyered.ts <applicationNumber>");
        process.exit(1);
    }
    if (!env.LAWYERED_BASE_URL ||
        !env.LAWYERED_CLIENT_ID ||
        !env.LAWYERED_CLIENT_SECRET) {
        console.error("LAWYERED_BASE_URL / LAWYERED_CLIENT_ID / LAWYERED_CLIENT_SECRET are not set in .env");
        process.exit(1);
    }
    await connectDB();
    const application = await InsuranceApplication.findOne({ applicationNumber });
    if (!application) {
        console.error(`No application found with number ${applicationNumber}`);
        process.exit(1);
    }
    console.log("What Wahano saved about this sync:", JSON.stringify(application.lawyered, null, 2), "\n");
    const planId = resolveLawyeredPlanId(application.plan.slug);
    if (planId === null) {
        console.error(`No Lawyered plan is mapped for "${application.plan.slug}".`);
        process.exit(1);
    }
    const payload = buildSubscriberPayload(application.driver, planId);
    console.log("Sending:", JSON.stringify(payload, null, 2), "\n");
    const loginResponse = await fetch(`${env.LAWYERED_BASE_URL}/vendor-portal/vendors/auth/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            clientId: env.LAWYERED_CLIENT_ID,
            clientSecret: env.LAWYERED_CLIENT_SECRET,
        }),
        signal: AbortSignal.timeout(15_000),
    });
    const login = (await loginResponse.json());
    if (!login.data?.accessToken) {
        console.error("Login failed:", JSON.stringify(login));
        process.exit(1);
    }
    const response = await fetch(`${env.LAWYERED_BASE_URL}/vendor-portal/vendors/subscribers`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-portal": "VENDOR_PORTAL",
            Authorization: `Bearer ${login.data.accessToken}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15_000),
    });
    console.log(`Lawyered answered ${response.status}:`);
    console.log(await response.text());
};
run()
    .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
})
    .catch(async (error) => {
    console.error(`Failed: ${error.message}`);
    await mongoose.disconnect().catch(() => undefined);
    process.exit(1);
});
//# sourceMappingURL=checkDriverOnLawyered.js.map