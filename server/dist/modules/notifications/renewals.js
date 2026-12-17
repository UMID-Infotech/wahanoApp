import Application from "../safar-suraksha/SafarSurakshaApplication.js";
import { Subscription } from "../reviews/models.js";
import { alertAdmin, safar, review } from "./business.js";
import { RENEWAL_WINDOW_DAYS } from "../safar-suraksha/planExpiry.js";
export async function renewalAlerts(channel, now = new Date()) {
    const day = 86400000;
    const window = {
        $gt: new Date(+now - day),
        $lte: new Date(+now + RENEWAL_WINDOW_DAYS * day),
    };
    async function remind(id, end, context) {
        const expired = end <= now;
        const date = end.toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            dateStyle: "medium",
            timeStyle: "short",
        });
        await alertAdmin(expired ? "subscription.expired" : "subscription.renewal", id + ":" + end.toISOString(), expired ? "Subscription expired" : "Renewal due within 30 days", id + " · Expiry " + date + " IST", context, channel);
    }
    for await (const a of Application.find({
        status: "confirmed",
        expiresAt: window,
        "lawyered.hasSubscription": { $ne: false },
        $or: [
            { activatedAt: { $lte: now } },
            { activatedAt: null, "lawyered.hasSubscription": true },
        ],
    })
        .select("applicationNumber expiresAt")
        .lean()
        .cursor()) {
        if (a.expiresAt)
            await remind(a.applicationNumber, a.expiresAt, safar);
    }
    for await (const s of Subscription.find({
        status: { $in: ["active", "expired"] },
        startsAt: { $lte: now },
        endsAt: window,
    })
        .select("endsAt status")
        .lean()
        .cursor()) {
        if (s.endsAt && (s.status === "active" || s.endsAt <= now))
            await remind(String(s._id), s.endsAt, review);
    }
}
//# sourceMappingURL=renewals.js.map