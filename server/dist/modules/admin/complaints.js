import { alertAdmin } from "../notifications/business.js";
import express from "express";
import { Types } from "mongoose";
import { Complaint, Notification } from "../operations/models.js";
import User from "../users/User.js";
import Service from "../services/Service.js";
const transitions = new Map([
    ["Open", ["Under Review"]],
    ["Under Review", ["In Progress"]],
    ["In Progress", ["Resolved"]],
    ["Resolved", ["Closed", "In Progress"]],
    ["Closed", []],
]);
const aliases = new Map([...transitions.keys()].map((s) => [s.toLowerCase(), s]));
export function display(s) {
    const key = String(s)
        .trim()
        .toLowerCase()
        .replace(/[-_ ]+/g, " ");
    return aliases.get(key) ?? (key === "pending" ? "Open" : "Unmapped");
}
const valid = (s) => typeof s === "string" && /^[a-f0-9]{24}$/.test(s);
const day = (s) => typeof s === "string" &&
    (!s ||
        (/^\d{4}-\d\d-\d\d$/.test(s) &&
            Number.isFinite(Date.parse(s)) &&
            new Date(s).toISOString().startsWith(s)));
export const complaints = express.Router();
complaints.use((_req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
});
complaints.get(["/", "/summary", "/driver/:driverId"], async (req, res) => {
    const { q = "", status = "", service = "", from = "", to = "", page = "1", } = req.query;
    const driver = req.params.driverId;
    if (typeof q !== "string" ||
        q.length > 100 ||
        typeof status !== "string" ||
        (status && !transitions.has(status) && status !== "Unmapped") ||
        (service !== "" && !valid(service)) ||
        (driver !== undefined && !valid(driver)) ||
        !day(from) ||
        !day(to) ||
        (from && to && from > to) ||
        typeof page !== "string" ||
        !/^[1-9]\d{0,6}$/.test(page)) {
        res.status(400).json({ message: "Check search, filters and date range." });
        return;
    }
    const filter = {};
    if (driver)
        filter.driver = driver;
    if (service)
        filter.service = service;
    if (from || to)
        filter.createdAt = {
            ...(from ? { $gte: new Date(from + "T00:00:00+05:30") } : {}),
            ...(to
                ? { $lt: new Date(Date.parse(to + "T00:00:00+05:30") + 86400000) }
                : {}),
        };
    const search = q.trim();
    if (search) {
        const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        const id = search.replace(/^CMP-/i, "").toLowerCase();
        const people = await User.distinct("_id", {
            $or: [{ name: pattern }, { phone: pattern }],
        });
        filter.$or = [
            { driver: { $in: people } },
            { description: pattern },
            ...(valid(id) ? [{ _id: id }] : []),
        ];
    }
    const [names, states] = await Promise.all([
        Service.find().select("name").sort({ name: 1 }).lean(),
        Complaint.distinct("status", filter),
    ]);
    const counts = Object.fromEntries([...transitions.keys()].map((k) => [k, 0]));
    const grouped = await Promise.all(states.map(async (raw) => ({
        raw,
        count: await Complaint.countDocuments({ ...filter, status: raw }),
    })));
    for (const { raw, count } of grouped) {
        const label = display(raw);
        counts[label] = (counts[label] ?? 0) + count;
    }
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const matched = status ? (counts[status] ?? 0) : total;
    if (status)
        filter.status = { $in: states.filter((s) => display(s) === status) };
    const rows = req.path === "/summary"
        ? []
        : await Complaint.find(filter)
            .select("driver service description status createdAt")
            .sort({ createdAt: -1, _id: -1 })
            .skip((Number(page) - 1) * 20)
            .limit(20)
            .lean();
    const drivers = await User.find({ _id: { $in: rows.map((r) => r.driver) } })
        .select("name phone")
        .lean();
    const people = new Map(drivers.map((d) => [String(d._id), d]));
    const services = new Map(names.map((s) => [String(s._id), s.name]));
    res.json({
        counts,
        total,
        matched,
        services: names,
        rows: rows.map((r) => ({
            id: r._id,
            driver: r.driver,
            name: people.get(String(r.driver))?.name,
            phone: people.get(String(r.driver))?.phone,
            service: services.get(String(r.service)),
            description: r.description,
            created: r.createdAt,
            status: display(r.status),
        })),
    });
});
complaints.get("/:id", async (req, res) => {
    const c = valid(req.params.id)
        ? await Complaint.findById(req.params.id).lean()
        : null;
    if (!c) {
        res.status(404).json({ message: "Complaint unavailable." });
        return;
    }
    const history = c.history ?? [];
    const [people, service] = await Promise.all([
        User.find({ _id: { $in: [c.driver, ...history.map((h) => h.by)] } })
            .select("name phone")
            .lean(),
        Service.findById(c.service).select("name").lean(),
    ]);
    const users = new Map(people.map((u) => [String(u._id), u]));
    const status = display(c.status);
    res.json({
        id: c._id,
        driver: c.driver,
        name: users.get(String(c.driver))?.name,
        phone: users.get(String(c.driver))?.phone,
        service: service?.name,
        description: c.description,
        created: c.createdAt,
        status,
        resolution: c.resolution,
        version: c.__v ?? 0,
        next: transitions.get(status) ?? [],
        history: history.map((h) => ({
            at: h.at,
            status: display(h.status),
            by: users.get(String(h.by))?.name ?? String(h.by ?? "Unknown"),
            remarks: h.remarks,
        })),
    });
});
complaints.patch("/:id/status", async (req, res) => {
    const { version, status, remarks = "" } = req.body ?? {};
    if (!valid(req.params.id) ||
        !Number.isSafeInteger(version) ||
        version < 0 ||
        !transitions.has(status) ||
        typeof remarks !== "string" ||
        remarks.length > 2000 ||
        (status === "Resolved" && !remarks.trim())) {
        res.status(400).json({
            message: "Choose a valid status and include resolution remarks when resolving.",
        });
        return;
    }
    const c = await Complaint.findById(req.params.id)
        .select("driver service status __v")
        .lean();
    if (!c) {
        res.status(404).json({ message: "Complaint unavailable." });
        return;
    }
    const previous = display(c.status);
    if ((c.__v ?? 0) !== version ||
        !transitions.get(previous)?.includes(status)) {
        res.status(409).json({
            message: "Status changed or transition unavailable. Refresh the complaint.",
        });
        return;
    }
    const change = {
        _id: new Types.ObjectId(),
        by: req.user._id,
        at: new Date(),
        status,
        remarks: remarks.trim(),
    };
    // Match the original spelling and revision, including pre-versioned demo documents.
    const result = await Complaint.updateOne({ _id: c._id, status: c.status, __v: c.__v ?? { $exists: false } }, {
        $set: {
            status,
            ...(status === "Resolved" ? { resolution: change.remarks } : {}),
        },
        $push: { history: change },
        $inc: { __v: 1 },
    }, { runValidators: true });
    if (!result.modifiedCount) {
        res
            .status(409)
            .json({ message: "Another update was saved. Refresh this complaint." });
        return;
    }
    res.locals.change = {
        target: "CMP-" + c._id,
        subjectId: c._id,
        before: { status: previous },
        after: { status },
    };
    // The history entry identifies one driver event. Never expose staff notes in the notification.
    res.locals.businessNotice = true;
    await alertAdmin("complaint.status", String(change._id), "Complaint " + status, "Complaints & support · CMP-" + c._id, { service: c.service });
    let notified = true;
    try {
        await Notification.create({
            _id: change._id,
            user: c.driver,
            complaint: c._id,
            event: "complaint_status",
            body: "Complaint CMP-" + c._id + " · " + status,
        });
    }
    catch {
        notified = false;
        console.error("Complaint notification unavailable", String(change._id));
    }
    res.json({ status, version: version + 1, notified });
});
//# sourceMappingURL=complaints.js.map