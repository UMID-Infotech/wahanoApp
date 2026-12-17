import { Payment, Request } from "../finance/models.js";
import { Complaint } from "../operations/models.js";
import { DriverBadge } from "../drivers/badgeModel.js";
import { Subscription, Ride, Trial } from "../reviews/models.js";
import Application from "../safar-suraksha/SafarSurakshaApplication.js";
import Service from "../services/Service.js";
// Membership includes unsuccessful attempts and requests. Sales use verified evidence separately.
export async function membership() {
    const [services, payments, bills, complaints, badges, apps, subscriptions, trials, rides,] = await Promise.all([
        Service.find().select("name code").lean(),
        Payment.find().select("driver service application subscription").lean(),
        Request.find().select("driver service").lean(),
        Complaint.find().select("driver service").lean(),
        DriverBadge.find().select("driver history.service").lean(),
        Application.distinct("user"),
        Subscription.distinct("driver"),
        Trial.distinct("driver"),
        Ride.distinct("driver"),
    ]);
    const codes = new Map(services.map((s) => [String(s._id), s.code]));
    const members = new Map();
    function add(driver, code) {
        if (!driver || !code)
            return;
        const id = String(driver), set = members.get(id) ?? new Set();
        set.add(code);
        members.set(id, set);
    }
    for (const p of payments)
        add(p.driver, codes.get(String(p.service)) ??
            (p.application
                ? "SAFAR_SURAKSHA"
                : p.subscription
                    ? "REVIEW_RATING"
                    : undefined));
    for (const row of [...bills, ...complaints])
        add(row.driver, codes.get(String(row.service)));
    for (const b of badges)
        for (const h of b.history)
            add(b.driver, codes.get(String(h.service)));
    for (const id of apps)
        add(id, "SAFAR_SURAKSHA");
    for (const id of [...subscriptions, ...trials, ...rides])
        add(id, "REVIEW_RATING");
    return { members, services };
}
//# sourceMappingURL=membership.js.map