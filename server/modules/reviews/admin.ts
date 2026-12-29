import { ensurePublicReviewCode } from "./publicLink.js";
import { quotes } from "./quotes.js";
import express from "express";
import { isObjectIdOrHexString as valid } from "mongoose";
import { Review, Ride, Trial, Subscription } from "./models.js";
import { Payment } from "../finance/models.js";
import User from "../users/User.js";
import { Profile } from "../operations/models.js";
import { activeRules } from "../rules/rules.js";

export const reviewAdmin = express.Router();
reviewAdmin.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
reviewAdmin.use("/quotes", quotes);
const statuses = ["verified", "pending", "rejected"];
import { metrics } from "./ratings.js";
reviewAdmin.get("/", async (req, res) => {
  const {
    driver,
    driverSearch,
    from,
    to,
    rating,
    status,
    section = "reviews",
    page = "1",
  } = req.query;
  const start = from ? new Date(String(from) + "T00:00:00+05:30") : null;
  const end = to ? new Date(String(to) + "T23:59:59.999+05:30") : null;
  if (
    (driver && !valid(driver)) ||
    (driverSearch !== undefined &&
      (typeof driverSearch !== "string" || driverSearch.length > 100)) ||
    (start && isNaN(+start)) ||
    (end && isNaN(+end)) ||
    (start && end && start > end) ||
    !/^\d{1,5}$/.test(String(page)) ||
    !Number(page) ||
    (rating && !/^[1-5]$/.test(String(rating))) ||
    (status && typeof status !== "string")
  ) {
    res.status(400).json({ message: "Check filters and date range." });
    return;
  }
  const range = { ...(start && { $gte: start }), ...(end && { $lte: end }) };
  const query: Record<string, unknown> = {
    ...(driver && { driver }),
    ...((start || end) && {
      [section === "reviews"
        ? "submittedAt"
        : section === "rides"
          ? "startedAt"
          : "createdAt"]: range,
    }),
  };
  const skip = (Number(page) - 1) * 25;
  const term = typeof driverSearch === "string" ? driverSearch.trim() : "";
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches = {
    role: "driver" as const,
    ...(term && {
      $or: [
        { name: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped } },
      ],
    }),
  };
  if (term && !driver) {
    query.driver = { $in: await User.distinct("_id", matches) };
  }
  const drivers = await User.find(matches)
    .select("name phone")
    .sort({ name: 1, _id: 1 })
    .limit(50)
    .lean();
  if (driver && !drivers.some((d) => String(d._id) === String(driver))) {
    const selected = await User.findOne({ _id: driver, role: "driver" })
      .select("name phone")
      .lean();
    if (selected) drivers.push(selected);
  }
  // Only full admin sees full registered numbers; never expose passenger contact fields.
  if (req.user?.role !== "admin") {
    for (const d of drivers)
      if (d.phone) d.phone = "••••••" + d.phone.slice(-4);
  }
  const list = async (rows: unknown[], count: number, extra = {}) =>
    res.json({ drivers, rows, count, ...extra });
  if (section === "subscriptions") {
    const now = new Date();
    if (status === "expired")
      query.$or = [
        { status: "expired" },
        { status: "active", endsAt: { $lte: now } },
      ];
    else if (status === "active")
      Object.assign(query, {
        status,
        startsAt: { $lte: now },
        endsAt: { $gt: now },
      });
    else if (status === "scheduled")
      Object.assign(query, { status: "active", startsAt: { $gt: now } });
    else if (["pending", "cancelled", "failed"].includes(String(status)))
      query.status = status;
    const items = await Subscription.find(query)
      .sort({ _id: -1 })
      .skip(skip)
      .limit(25)
      .populate("plan", "name days")
      .populate("driver", "name")
      .lean();
    const payments = await Payment.find({
      subscription: { $in: items.map((i) => i._id) },
    })
      .select(
        "subscription amountPaise status verifiedAt orderId paymentId pricePaise discountPaise walletPaise taxPaise commissionPaise",
      )
      .lean();
    await list(
      items.map((i) => ({
        ...i,
        status:
          i.status === "active" && i.endsAt && i.endsAt <= now
            ? "expired"
            : i.status === "active" && i.startsAt && i.startsAt > now
              ? "scheduled"
              : i.status,
        payments: payments.filter(
          (p) => String(p.subscription) === String(i._id),
        ),
      })),
      await Subscription.countDocuments(query),
    );
    return;
  }
  if (section === "trials") {
    const rules = await activeRules("review");
    const grants = await Trial.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(25)
      .populate("driver assignedBy", "name")
      .lean();
    const totals = await Trial.aggregate([
      { $match: Trial.find(query).cast(Trial) },
      {
        $group: {
          _id: null,
          allocated: { $sum: "$allocated" },
          used: { $sum: "$used" },
        },
      },
    ]);
    await list(grants, await Trial.countDocuments(query), {
      totals: totals[0],
      defaultRides: rules.values.trialRides,
    });
    return;
  }
  if (section === "rides") {
    const rideId = req.query.rideId;
    if (rideId && (typeof rideId !== "string" || rideId.length > 100)) {
      res.status(400).json({ message: "Check ride ID." });
      return;
    }
    if (rideId) query.rideId = rideId;
    const filterFeedback = status === "pending" || status === "submitted";
    if (filterFeedback) query.status = "completed";
    else if (status) query.status = status;
    const [result] = await Ride.aggregate([
      { $match: Ride.find(query).cast(Ride) },
      { $sort: { startedAt: -1, _id: -1 } },
      {
        $lookup: {
          from: Review.collection.name,
          localField: "_id",
          foreignField: "ride",
          as: "feedback",
          pipeline: [
            {
              $project: {
                status: 1,
                ratings: 1,
                comment: 1,
                flagged: 1,
                submittedAt: 1,
              },
            },
          ],
        },
      },
      ...(filterFeedback
        ? [{ $match: { "feedback.0": { $exists: status === "submitted" } } }]
        : []),
      {
        $facet: {
          rows: [
            { $skip: skip },
            { $limit: 25 },
            { $unset: "qrHash" },
            { $set: { feedback: { $first: "$feedback" } } },
          ],
          count: [{ $count: "total" }],
        },
      },
    ]);
    await Ride.populate(result.rows, [
      { path: "driver", select: "name" },
      { path: "vehicle", select: "registration make category" },
    ]);
    await list(result.rows, result.count[0]?.total ?? 0);
    return;
  }
  if (status === "flagged") query.flagged = true;
  else if (status) query.status = status;
  if (rating) query["ratings.overall"] = Number(rating);
  const scores = await Review.aggregate([
    { $match: Review.find(query).cast(Review) },
    {
      $group: {
        _id: null,
        ...Object.fromEntries(
          metrics.map((k) => [k, { $avg: "$ratings." + k }]),
        ),
      },
    },
  ]);
  await list(
    await Review.find(query)
      .sort({ submittedAt: -1, _id: -1 })
      .skip(skip)
      .limit(25)
      .populate("driver", "name")
      .populate("ride", "rideId")
      .lean(),
    await Review.countDocuments(query),
    { scores: scores[0] },
  );
});
reviewAdmin.get("/:id", async (req, res) => {
  const row = valid(req.params.id)
    ? await Review.findById(req.params.id)
        .select("+passengerName +passengerMobile +internalRemarks")
        .populate("verifiedBy", "name")
    : null;
  if (!row) {
    res.sendStatus(404);
    return;
  }
  res.json(row);
});
reviewAdmin.patch("/:id", async (req, res) => {
  const { status, flagged, internalRemarks, version } = req.body ?? {};
  if (
    !valid(req.params.id) ||
    !statuses.includes(status) ||
    typeof flagged !== "boolean" ||
    typeof internalRemarks !== "string" ||
    internalRemarks.length > 1000 ||
    !Number.isSafeInteger(version)
  ) {
    res.status(400).json({ message: "Invalid review decision." });
    return;
  }
  const change = {
    status,
    flagged,
    internalRemarks: internalRemarks.trim(),
    verifiedBy: status === "pending" ? null : req.user!._id,
  };
  const before = await Review.findOneAndUpdate(
    { _id: req.params.id, __v: version },
    { $set: change, $inc: { __v: 1 } },
  ).select("status flagged");
  if (!before) {
    res.status(409).json({ message: "Refresh this review before saving." });
    return;
  }
  res.locals.change = {
    subjectId: before._id,
    before: { status: before.status, flagged: before.flagged },
    after: { status, flagged },
  };
  res.json({ success: true });
});
reviewAdmin.post("/default-trial", async (req, res) => {
  const { driver } = req.body ?? {};
  const rules = await activeRules("review");
  if (
    !valid(driver) ||
    !rules.id ||
    !rules.values.trialRides ||
    !(await User.exists({
      _id: driver,
      role: "driver",
      blockedAt: null,
      status: "active",
    })) ||
    !(await Profile.exists({ driver, active: true, status: "approved" }))
  ) {
    res.status(400).json({
      message: "Select an approved, active driver and check trial settings.",
    });
    return;
  }
  try {
    if (!(await Trial.exists({ driver, kind: "default" }))) {
      const grant = await Trial.create({
        driver,
        kind: "default",
        allocated: rules.values.trialRides,
        used: 0,
        rules: rules.id,
        assignedBy: req.user!._id,
        requestKey: "default:" + String(driver).toLowerCase(),
      });
      await ensurePublicReviewCode(driver).catch(() =>
        console.warn("Public driver link will be provisioned on profile read."),
      );
      res.locals.change = {
        target: driver,
        subjectId: grant._id,
        after: { allocated: grant.allocated },
      };
      res.status(201).json({ success: true });
      return;
    }
  } catch (e) {
    if ((e as { code?: number }).code !== 11000) throw e;
  }
  res.status(409).json({ message: "Default trial already granted." });
});
