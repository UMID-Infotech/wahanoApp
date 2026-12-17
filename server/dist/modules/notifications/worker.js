import { renewalAlerts } from "./renewals.js";
import { Activity } from "../operations/models.js";
import { enqueueEmail, processOne, smtpChannel, } from "./email.js";
import { settings } from "./settings.js";
// Extend the dispatch here for other channels. No raw admin snapshots or contact data.
export async function dispatch(event, channel) {
    await enqueueEmail(event, channel);
}
const labels = {
    users: "User account",
    "business-rules": "Business rules",
    numbers: "Mobile access",
    agents: "Partner",
    registrations: "Franchise registration",
    faqs: "FAQ",
    plans: "Safar Suraksha plan",
    services: "Service",
    "review-prices": "Review plan pricing",
    banners: "Promotional banner",
    "service-content": "Service content",
    coupons: "Coupon",
    education: "Education video",
    "education-categories": "Education categories",
    withdrawals: "Withdrawal",
    drivers: "Driver",
    "driver-directory": "Driver profile",
    lawyered: "Lawyered",
    enquiries: "Enquiry",
    "agent-requests": "Agent request",
    about: "Website content",
};
const actions = {
    approved: "approved",
    paid: "paid",
    rejected: "rejected",
    create: "created",
    update: "updated",
    delete: "deleted",
    block: "blocked",
    unblock: "unblocked",
    blacklist: "blacklisted",
    whitelist: "whitelisted",
    status: "status changed",
    document: "document updated",
    "follow-up": "follow-up updated",
    "follow-ups": "follow-up added",
    retry: "retry requested",
};
export async function flushActivity(channel) {
    // Only successful application actions explicitly marked for this channel are dispatched.
    const entries = await Activity.find({ emailPending: channel.mode })
        .select("module action at")
        .sort({ at: 1 })
        .limit(25)
        .lean();
    for (const entry of entries) {
        const key = String(entry._id);
        const title = (labels[entry.module] ?? "Admin record") +
            " " +
            (actions[entry.action] ?? "updated");
        await dispatch({
            key,
            event: "admin." + entry.module + "." + entry.action,
            title,
            summary: "Open Users & access → Admin activity in WAHANO to review this change. Activity ID: " +
                key,
            at: entry.at,
        }, channel);
        await Activity.updateOne({ _id: entry._id, emailPending: channel.mode }, { $unset: { emailPending: 1 } }, { timestamps: false });
    }
}
export function startNotificationWorker() {
    console.log("[notifications] Email mode:", settings.mode);
    if (settings.mode === "disabled")
        return;
    const channel = settings.mode === "simulate" ? settings : smtpChannel(settings);
    let busy = false;
    let nextRenewal = 0;
    const tick = async () => {
        if (busy)
            return;
        busy = true;
        try {
            await flushActivity(channel);
            if (Date.now() >= nextRenewal) {
                nextRenewal = Date.now() + 3600000;
                void renewalAlerts(channel).catch(() => console.error("[notifications] Renewal scan failed."));
            }
            for (let i = 0; i < 25; i++)
                if (!(await processOne(channel)))
                    break;
        }
        catch {
            console.error("[notifications] Queue unavailable. Retrying on next poll.");
        }
        finally {
            busy = false;
        }
    };
    void tick();
    const timer = setInterval(() => void tick(), 5000);
    timer.unref();
    return () => clearInterval(timer);
}
//# sourceMappingURL=worker.js.map