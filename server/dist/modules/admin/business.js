import { costScreen } from "./costs.js";
import { display } from "./complaints.js";
import { membership } from "./membership.js";
import { report } from "./payments.js";
import { Ledger, Batch } from "../finance/models.js";
import { Complaint, Profile, Restriction } from "../operations/models.js";
import { Subscription, Ride, Trial, Review } from "../reviews/models.js";
import Application from "../safar-suraksha/SafarSurakshaApplication.js";
import User from "../users/User.js";
import Service from "../services/Service.js";
import Enquiry from "../enquiries/CallbackEnquiry.js";
import { coverage } from "./purchases.js";
const paid = (r) => r.status === "successful";
const sale = (r) => !r.custom && (paid(r) || r.status === "free");
const revenue = (r) => r.price - r.discount - r.wallet;
const commission = (r) => (paid(r) ? (r.commission ?? 0) : 0);
const sum = (rows, value) => rows.reduce((n, r) => n + value(r), 0);
const timestamp = (r) => (paid(r) && r.verified ? r.verified : r.created);
const day = (at) => new Date(+at + 19800000).toISOString().slice(0, 10);
const unique = (ids) => new Set(ids.filter(Boolean)).size;
export function metrics(rows, showProfit) {
    const orders = rows.filter(sale);
    const net = sum(orders, revenue), earned = sum(orders, commission);
    const settled = sum(orders, (r) => (r.paidOut ? commission(r) : 0));
    const missing = orders.filter((r) => r.cost == null).length;
    const cost = sum(orders, (r) => r.cost ?? 0);
    const gross = missing || !orders.length ? null : net - cost - earned;
    return {
        orders: orders.length,
        customers: unique(orders.map((r) => r.driver)),
        collection: sum(rows, (r) => (paid(r) ? r.amount : 0)),
        custom: sum(rows, (r) => (paid(r) && r.custom ? r.amount : 0)),
        revenue: net,
        discount: sum(orders, (r) => r.discount),
        wallet: sum(orders, (r) => r.wallet),
        tax: sum(orders, (r) => r.tax),
        commission: earned,
        paid: settled,
        pending: earned - settled,
        ...(showProfit
            ? {
                missing,
                cost,
                gross,
                margin: gross != null && net > 0
                    ? Math.round((gross * 10000) / net) / 100
                    : null,
            }
            : {}),
    };
}
function groups(rows, key) {
    const map = new Map();
    for (const row of rows) {
        const k = key(row);
        const list = map.get(k) ?? [];
        list.push(row);
        map.set(k, list);
    }
    return [...map.entries()];
}
const validDay = (s) => !s ||
    (/^\d{4}-\d\d-\d\d$/.test(s) &&
        Number.isFinite(Date.parse(s)) &&
        new Date(s).toISOString().startsWith(s));
const validId = (s) => !s || /^[a-f0-9]{24}$/.test(s);
const statuses = [
    "successful",
    "free",
    "pending",
    "unverified",
    "cancelled",
    "failed",
];
export const business = async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    const can = (k) => req.user.role === "admin" ||
        req.user.reviewPermissions?.includes(k) === true;
    const finance = can("finance"), profit = finance && can("profit");
    const { service = "", source = "", partner = "", driver = "", status = "", from = "", to = "", page = "1", } = req.query;
    if ([service, source, partner, driver, status, from, to, page].some((v) => typeof v !== "string") ||
        !validId(String(driver)) ||
        !validId(String(partner)) ||
        !validDay(String(from)) ||
        !validDay(String(to)) ||
        (from && to && from > to) ||
        !["", ...statuses].includes(String(status)) ||
        !["", "direct", "agent", "franchise", "unassigned"].includes(String(source)) ||
        !/^\d{1,6}$/.test(String(page)) ||
        Number(page) < 1) {
        res.status(400).json({ message: "Check the dates and filters." });
        return;
    }
    const now = new Date(), until = new Date(+now + 30 * 86400000);
    const services = await Service.find()
        .select("code name isActive")
        .sort({ displayOrder: 1, name: 1 })
        .lean();
    const names = new Map([
        ["SAFAR_SURAKSHA", "Safar Suraksha"],
        ["REVIEW_RATING", "Review & Rating"],
    ]);
    for (const s of services)
        names.set(s.code, s.name);
    if (service &&
        !names.has(String(service)) &&
        !["UNKNOWN", "REVIEW_RATING", "SAFAR_SURAKSHA"].includes(String(service))) {
        res.status(400).json({ message: "Unknown service." });
        return;
    }
    const product = services.find((s) => s.code === service);
    const start = from ? new Date(from + "T00:00:00+05:30") : null, end = to ? new Date(Date.parse(to + "T00:00:00+05:30") + 86400000) : null;
    const range = {
        ...(start ? { $gte: start } : {}),
        ...(end ? { $lt: end } : {}),
    };
    const dates = from || to ? { createdAt: range } : {};
    const inRange = (at) => (!start || at >= start) && (!end || at < end);
    const all = (await report()).filter((r) => !service || r.service === service);
    const options = (by) => Array.from(new Map(all.flatMap((r) => r[by]
        ? [
            [
                r[by],
                (by === "driver" ? r.name : r.partner) ?? r[by],
            ],
        ]
        : [])), ([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
    const filtered = all.filter((r) => (!driver || r.driver === driver) &&
        (!partner || r.partnerId === partner) &&
        (!source || source === r.source) &&
        (!status || r.status === status));
    const rows = filtered
        .filter((r) => inRange(timestamp(r)))
        .sort((a, b) => +timestamp(b) - +timestamp(a));
    if (req.path === "/business/costs") {
        await costScreen(req, res, rows, names);
        return;
    }
    const safar = !service || service === "SAFAR_SURAKSHA", review = !service || service === "REVIEW_RATING";
    const scope = product
        ? { service: product._id }
        : service
            ? { service: null }
            : {};
    const [users, profiles, blocked, complaints, enquiries, apps, subs, trials, rides, reviews, registrations,] = await Promise.all([
        User.find().select("role status createdAt +blockedAt").lean(),
        Profile.find().select("status driver").lean(),
        Restriction.countDocuments({ blocked: true }),
        Complaint.find({ ...scope, ...dates })
            .select("status")
            .lean(),
        !service ? Enquiry.find(dates).select("status").lean() : [],
        safar
            ? Application.find({ status: "confirmed" })
                .select("user activatedAt expiresAt lawyered.hasSubscription lawyered.status")
                .lean()
            : [],
        review
            ? Subscription.find().select("driver status startsAt endsAt").lean()
            : [],
        review ? Trial.find().select("driver allocated used").lean() : [],
        review
            ? Ride.find(from || to ? { startedAt: range } : {})
                .select("driver status")
                .lean()
            : [],
        review
            ? Review.find(from || to ? { submittedAt: range } : {})
                .select("driver status flagged ratings.overall visibleAt")
                .lean()
            : [],
        service
            ? [...(await membership()).members]
                .filter(([, codes]) => codes.has(String(service)))
                .map(([id]) => id)
            : [],
    ]);
    const members = new Set(all.flatMap((r) => (r.driver ? [r.driver] : [])));
    for (const row of [
        ...subs,
        ...trials,
        ...rides,
        ...registrations.map((driver) => ({ driver })),
    ])
        members.add(String(row.driver));
    const accounts = users.filter((u) => !service || members.has(String(u._id)));
    const docs = profiles.filter((p) => !service || members.has(String(p.driver)));
    const coverageRows = apps.map((a) => coverage(now, a.activatedAt, a.expiresAt, a.lawyered?.hasSubscription ?? undefined));
    const live = subs.filter((s) => s.status === "active" &&
        s.startsAt &&
        s.startsAt <= now &&
        s.endsAt &&
        s.endsAt > now);
    const balances = new Map();
    for (const t of trials)
        balances.set(String(t.driver), (balances.get(String(t.driver)) ?? 0) + t.allocated - t.used);
    const approved = reviews.filter((r) => r.status === "verified" && !r.flagged && r.visibleAt <= now);
    const operations = {
        "Approved profiles": docs.filter((d) => d.status === "approved").length,
        "Rejected profiles": docs.filter((d) => d.status === "rejected").length,
        "Pending profiles": docs.filter((d) => ["pending", "resubmitted"].includes(d.status)).length,
        Drivers: accounts.filter((u) => u.role === "driver").length,
        "Active accounts": accounts.filter((u) => u.status === "active").length,
        "Inactive accounts": accounts.filter((u) => u.status !== "active").length,
        "Blocked accounts": accounts.filter((u) => u.blockedAt).length,
        ...(!service
            ? {
                "All users": users.length,
                Agents: users.filter((u) => u.role === "on_role_agent").length,
                Franchises: users.filter((u) => u.role === "off_role_agent").length,
                "Blocked numbers": blocked,
            }
            : {
                "Selling partners": unique(all.filter(sale).map((r) => r.partnerId)),
            }),
        ...(safar
            ? {
                "Safar active": coverageRows.filter((c) => c === "Active").length,
                "Safar expired": coverageRows.filter((c) => c === "Expired").length,
                "Awaiting activation": coverageRows.filter((c) => c === "Pending" || c === "Awaiting confirmation").length,
                "Safar renewals · 30 days": apps.filter((a, i) => coverageRows[i] === "Active" &&
                    a.expiresAt &&
                    a.expiresAt <= until).length,
                "Lawyered synced": apps.filter((a) => a.lawyered?.status === "synced")
                    .length,
                "Lawyered failed": apps.filter((a) => a.lawyered?.status === "failed")
                    .length,
            }
            : {}),
        ...(review
            ? {
                "Active subscriptions": live.length,
                "Expired subscriptions": subs.filter((s) => s.status === "expired" ||
                    (s.status === "active" && s.endsAt && s.endsAt <= now)).length,
                "Review renewals · 30 days": live.filter((s) => s.endsAt && s.endsAt <= until).length,
                "Trial drivers": balances.size,
                "Trials exhausted": [...balances.values()].filter((n) => n === 0)
                    .length,
            }
            : {}),
    };
    const activity = {
        "New accounts": accounts.filter((u) => inRange(u.createdAt)).length,
        Complaints: complaints.length,
        Open: complaints.filter((c) => display(c.status) === "Open").length,
        "Under review": complaints.filter((c) => display(c.status) === "Under Review").length,
        "In progress": complaints.filter((c) => display(c.status) === "In Progress")
            .length,
        Resolved: complaints.filter((c) => display(c.status) === "Resolved").length,
        Closed: complaints.filter((c) => display(c.status) === "Closed").length,
        ...(!service
            ? {
                Enquiries: enquiries.length,
                "New enquiries": enquiries.filter((e) => e.status === "new").length,
            }
            : {}),
        ...(review
            ? {
                Rides: rides.length,
                "Completed rides": rides.filter((r) => r.status === "completed")
                    .length,
                Reviews: reviews.length,
                "Pending reviews": reviews.filter((r) => r.status === "pending")
                    .length,
                "Flagged reviews": reviews.filter((r) => r.flagged).length,
                "Verified rating": approved.length
                    ? (sum(approved, (r) => r.ratings?.overall ?? 0) / approved.length).toFixed(2)
                    : "—",
            }
            : {}),
    };
    const result = { services, operations, activity };
    if (!finance) {
        res.json(result);
        return;
    }
    const ids = all
        .filter((r) => r.id.startsWith("p-"))
        .map((r) => r.id.slice(2));
    const [entries, batches] = await Promise.all([
        Ledger.find({ ...(service ? { payment: { $in: ids } } : {}), ...dates })
            .select("kind coins")
            .lean(),
        Batch.find({
            ...(service ? { payment: { $in: ids } } : {}),
            $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
        })
            .select("remaining")
            .lean(),
    ]);
    const split = (key) => groups(rows, key)
        .map(([id, list]) => ({ id, ...metrics(list, profit) }))
        .sort((a, b) => b.revenue - a.revenue);
    const offset = (Number(page) - 1) * 25;
    const details = req.path.endsWith("/export")
        ? rows
        : rows.slice(offset, offset + 25);
    const label = (code) => names.get(code) ?? "Unassigned";
    res.json({
        ...result,
        coins: {
            issued: sum(entries, (r) => (r.kind === "credit" ? r.coins : 0)),
            redeemed: sum(entries, (r) => (r.kind === "redeem" ? r.coins : 0)),
            outstanding: sum(batches, (r) => r.remaining),
        },
        drivers: options("driver"),
        partners: options("partnerId"),
        totals: metrics(rows, profit),
        count: rows.length,
        states: Object.fromEntries(statuses.map((s) => [s, rows.filter((r) => r.status === s).length])),
        byService: split((r) => r.service).map((r) => ({
            ...r,
            label: label(r.id),
        })),
        bySource: split((r) => r.source),
        byPartner: split((r) => r.partnerId ?? "").filter((r) => r.id),
        trend: groups(filtered.filter(sale), (r) => day(timestamp(r)) + "|" + r.source).map(([k, list]) => ({
            date: k.slice(0, 10),
            source: k.slice(11),
            ...metrics(list, profit),
        })),
        transactions: details.map((r) => ({
            id: r.orderId ?? r.id,
            date: timestamp(r),
            driver: r.name,
            partner: r.partner,
            service: label(r.service),
            source: r.source,
            plan: r.plan ?? r.request,
            status: r.status,
            isRequest: r.custom,
            ...metrics([r], profit),
        })),
    });
};
//# sourceMappingURL=business.js.map