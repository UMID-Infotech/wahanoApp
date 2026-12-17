import { membership } from "../admin/membership.js";
import { DriverBadge } from "./badgeModel.js";
import { readBadge, requestBadge, decideBadge } from "./badges.js";
import express from "express";
import mongoose from "mongoose";
import User from "../users/User.js";
import { Profile, Verification, Vehicle, Restriction, } from "../operations/models.js";
import { mobile, isRestricted } from "../operations/accessPolicy.js";
import { Subscription, Trial, Plan } from "../reviews/models.js";
import Application from "../safar-suraksha/SafarSurakshaApplication.js";
import { describe } from "./driverController.js";
import { media, submit } from "./verificationMedia.js";
// Both routers are mounted after authentication and role checks.
export const directory = express.Router();
export const selfVerification = express.Router();
directory.use((_req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
});
selfVerification.use((_req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
});
directory.param("id", async (_req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id) ||
        !(await User.exists({ _id: id, role: "driver" }))) {
        res.status(404).json({ message: "Driver unavailable." });
        return;
    }
    next();
});
directory.patch("/:id/badge", decideBadge);
selfVerification.get("/badge", readBadge);
selfVerification.post("/badge", requestBadge);
directory.get("/", async (req, res) => {
    const { members, services } = await membership();
    const code = req.query.service;
    if (code && !services.some((s) => s.code === code)) {
        res.status(400).json({ message: "Unknown service." });
        return;
    }
    const users = await User.find({ role: "driver" })
        .select("name phone email status createdAt driverProfile.vehicleNumber +blockedAt")
        .sort({ createdAt: -1 });
    const [profiles, vehicles, blocked, badges] = await Promise.all([
        Profile.find({ driver: { $in: users.map((u) => u._id) } }).select("driver vehicle status updatedAt"),
        Vehicle.find({ driver: { $in: users.map((u) => u._id) } }).select("registration driver"),
        Restriction.distinct("phone", { blocked: true }),
        DriverBadge.find().select("driver state updatedAt").lean(),
    ]);
    const byBadge = new Map(badges.map((b) => [String(b.driver), b]));
    const restricted = new Set(blocked);
    const byDriver = new Map(profiles.map((p) => [String(p.driver), p]));
    const numbers = new Map(vehicles.map((v) => [String(v._id), v.registration]));
    res.json({
        drivers: users
            .filter((u) => !code || members.get(String(u._id))?.has(String(code)))
            .map((u) => {
            const p = byDriver.get(String(u._id));
            return {
                id: u._id,
                services: services
                    .filter((s) => members.get(String(u._id))?.has(s.code))
                    .map((s) => s.name),
                name: u.name,
                badge: byBadge.get(String(u._id))?.state ?? "none",
                badgeAt: byBadge.get(String(u._id))?.updatedAt,
                email: u.email,
                phone: u.phone,
                status: u.status,
                blocked: !!u.blockedAt || restricted.has(mobile(u.phone ?? "")),
                verification: p?.status ?? "not_submitted",
                registration: numbers.get(String(p?.vehicle)) ?? u.driverProfile?.vehicleNumber,
                createdAt: u.createdAt,
                updatedAt: p?.updatedAt,
            };
        }),
    });
});
async function details(driver, admin) {
    const u = await User.findOne({ _id: driver, role: "driver" }).select("name email phone status driverProfile +blockedAt");
    if (!u)
        return null;
    const p = await Profile.findOne({ driver }).select("+licence +licenceFile");
    const vehicle = p && (await Vehicle.findOne({ _id: p.vehicle, driver }).select("+video"));
    const history = p
        ? await Verification.find({ profile: p._id })
            .sort({ at: -1 })
            .populate("reviewer", "name")
        : [];
    const blocked = !!u.blockedAt || (await isRestricted(u.phone));
    const active = u.status === "active" && !blocked;
    const mediaSlots = Object.entries({
        front: vehicle?.front,
        rear: vehicle?.rear,
        left: vehicle?.left,
        right: vehicle?.right,
        video: vehicle?.video,
        licence: p?.licenceFile,
    })
        .filter(([, v]) => v?.startsWith("private:"))
        .map(([k]) => k);
    const badge = await DriverBadge.findOne({ driver })
        .select(admin ? "state history revision" : "state")
        .lean();
    const profile = {
        badge: badge?.state ?? "none",
        id: u._id,
        name: u.name,
        phone: u.phone,
        email: u.email,
        status: u.status,
        blocked,
        verification: p?.status ?? "not_submitted",
        revision: p?.updatedAt,
        licence: p?.licence ?? u.driverProfile?.licenseNumber,
        validUntil: p?.validUntil ?? u.driverProfile?.licenseExpiry,
        registration: vehicle?.registration ?? u.driverProfile?.vehicleNumber,
        category: vehicle?.category ?? u.driverProfile?.vehicleType,
        make: vehicle?.make,
        media: mediaSlots,
        remarks: p?.status === "rejected"
            ? (p.lastDecision?.remarks ?? history[0]?.remarks)
            : undefined,
        reviewEligible: !!(active && p?.active && p.status === "approved"),
    };
    if (!admin)
        return profile;
    const [orders, subscriptions, trials] = await Promise.all([
        Application.find({
            $or: [
                { user: driver },
                {
                    user: null,
                    "driver.email": u.email.toLowerCase(),
                    ...(u.phone ? { "driver.phone": u.phone } : {}),
                },
            ],
        })
            .select("applicationNumber plan totalAmount status createdAt expiresAt")
            .sort({ createdAt: -1 }),
        Subscription.find({ driver }).sort({ createdAt: -1 }),
        Trial.find({ driver }).select("allocated used"),
    ]);
    const plans = await Plan.find({
        _id: { $in: subscriptions.map((s) => s.plan) },
    }).select("name");
    const names = new Map(plans.map((x) => [String(x._id), x.name]));
    const now = new Date();
    return {
        ...profile,
        badgeRevision: badge?.revision ?? 0,
        badgeHistory: (badge?.history ?? [])
            .map((h) => ({
            at: h.at,
            state: h.state,
            by: String(h.by),
            service: h.serviceName,
        }))
            .reverse(),
        history: history.map((h) => ({
            decision: h.decision,
            method: h.method,
            remarks: h.remarks,
            at: h.at,
            reviewer: h.reviewer?.name,
        })),
        purchases: orders.map((o) => ({
            number: o.applicationNumber,
            plan: o.plan.name,
            amount: o.totalAmount,
            status: o.status,
            createdAt: o.createdAt,
            expiresAt: o.status === "confirmed"
                ? (o.expiresAt ?? describe(o, now).expiryDate)
                : null,
        })),
        subscriptions: subscriptions.map((s) => ({
            plan: s.terms?.name ?? names.get(String(s.plan)) ?? "Review & Rating",
            status: s.status === "active" && s.endsAt && s.endsAt <= new Date()
                ? "expired"
                : s.status === "active" && s.startsAt && s.startsAt > new Date()
                    ? "scheduled"
                    : s.status,
            startsAt: s.startsAt,
            endsAt: s.endsAt,
        })),
        remaining: trials.reduce((sum, t) => sum + t.allocated - t.used, 0),
        active,
    };
}
directory.get("/:id", async (req, res) => {
    res.json(await details(req.params.id, true));
});
selfVerification.get("/", async (req, res) => {
    res.json(await details(String(req.user._id), false));
});
selfVerification.post("/", ...submit);
directory.get("/:id/media/:slot", media);
selfVerification.get("/media/:slot", media);
// Review eligibility is independent of Safar Suraksha purchases. The parent
// driver's authentication middleware has already checked account restrictions.
selfVerification.get("/review-access", async (req, res) => {
    const driver = req.user._id;
    if (!(await Profile.exists({ driver, status: "approved", active: true }))) {
        res
            .status(403)
            .json({ message: "An active, approved driver profile is required." });
        return;
    }
    const now = new Date();
    const plan = await Subscription.exists({
        driver,
        status: "active",
        startsAt: { $lte: now },
        endsAt: { $gt: now },
    });
    const trial = await Trial.exists({
        driver,
        $expr: { $gt: ["$allocated", "$used"] },
    });
    if (!plan && !trial) {
        res.status(403).json({ message: "No active subscription or trial rides." });
        return;
    }
    res.json({ access: plan ? "subscription" : "trial" });
});
directory.patch("/:id/status", async (req, res) => {
    const { active } = req.body ?? {}, driver = req.params.id;
    if (typeof active !== "boolean") {
        res.status(400).json({ message: "Choose an account status." });
        return;
    }
    if (active &&
        (await isRestricted((await User.findById(driver).select("phone"))?.phone))) {
        res.status(409).json({ message: "This mobile number is blocked." });
        return;
    }
    const status = active ? "active" : "inactive", prior = active ? "inactive" : "active";
    const user = await User.findOneAndUpdate({ _id: driver, role: "driver", status: prior, blockedAt: null }, {
        $set: { status, sessionsInvalidBefore: new Date() },
        $inc: { sessionVersion: 1 },
    }, { returnDocument: "after" });
    if (!user) {
        res
            .status(409)
            .json({ message: "Account changed or blocked. Refresh the directory." });
        return;
    }
    await Profile.updateOne({ driver }, { active });
    res.locals.change = {
        target: driver,
        subjectId: driver,
        before: { status: prior },
        after: { status },
    };
    res.json({ success: true });
});
directory.post("/:id/decision", async (req, res) => {
    const { decision, method, revision, remarks = "" } = req.body ?? {};
    const driver = req.params.id;
    if (!["approved", "rejected"].includes(decision) ||
        !["phone", "video"].includes(method) ||
        typeof remarks !== "string" ||
        remarks.length > 1000 ||
        (decision === "rejected" && !remarks.trim()) ||
        typeof revision !== "string" ||
        !Number.isFinite(Date.parse(revision))) {
        res.status(400).json({
            message: "Choose a verification method and decision. Rejection requires a reason (up to 1,000 characters).",
        });
        return;
    }
    const record = {
        method,
        remarks: remarks.trim(),
        reviewer: req.user._id,
        at: new Date(),
    };
    const pending = await Profile.findOne({
        driver,
        status: { $in: ["pending", "resubmitted"] },
        updatedAt: new Date(revision),
    });
    if (!pending) {
        res.status(409).json({ message: "Profile changed. Reopen this driver." });
        return;
    }
    if (decision === "approved" &&
        pending.validUntil.getTime() + 86400000 - 19800000 <= Date.now()) {
        res
            .status(400)
            .json({ message: "Licence expired. Request a new submission." });
        return;
    }
    if (!(await Vehicle.exists({ _id: pending.vehicle, driver }))) {
        res.status(409).json({ message: "Vehicle record unavailable." });
        return;
    }
    const result = await Profile.updateOne({
        _id: pending._id,
        driver,
        status: pending.status,
        updatedAt: pending.updatedAt,
    }, { $set: { status: decision, lastDecision: record } });
    if (!result.modifiedCount) {
        res.status(409).json({ message: "Already reviewed. Refresh the profile." });
        return;
    }
    await Verification.create({ profile: pending._id, decision, ...record });
    await User.updateOne({ _id: driver, role: "driver" }, { "driverProfile.isVerified": decision === "approved" });
    res.locals.change = {
        target: driver,
        subjectId: driver,
        action: decision,
        before: { verification: pending.status },
        after: { verification: decision, method },
    };
    res.json({ success: true });
});
//# sourceMappingURL=directory.js.map