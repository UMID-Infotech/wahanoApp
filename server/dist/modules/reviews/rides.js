import { DriverBadge } from "../drivers/badgeModel.js";
import { createHash, createHmac, randomUUID } from "node:crypto";
import express from "express";
import { env } from "../../config/env.js";
import { Ride, Trial, Review, Subscription } from "./models.js";
import User from "../users/User.js";
import { Profile, Vehicle } from "../operations/models.js";
import { activeRules } from "../rules/rules.js";
import { metrics } from "./ratings.js";
import Service from "../services/Service.js";
export const driverRides = express.Router(), passengerFeedback = express.Router();
const token = (id) => createHmac("sha256", env.JWT_SECRET)
    .update("ride-feedback:" + id)
    .digest("base64url");
const hash = (s) => createHash("sha256").update(s).digest("hex");
function point(body) {
    const { lat, lng, address } = body ?? {};
    if (typeof lat !== "number" ||
        typeof lng !== "number" ||
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        Math.abs(lat) > 90 ||
        Math.abs(lng) > 180 ||
        typeof address !== "string" ||
        !address.trim() ||
        address.length > 500)
        return null;
    return { lat, lng, address: address.trim() };
}
for (const router of [driverRides, passengerFeedback])
    router.use((_req, res, next) => {
        res.set("Cache-Control", "private, no-store");
        next();
    });
driverRides.use(async (req, res, next) => {
    const p = await Profile.findOne({
        driver: req.user._id,
        active: true,
        status: "approved",
    });
    if (!p ||
        !(await Service.exists({
            code: "REVIEW_RATING",
            isActive: true,
            comingSoon: { $ne: true },
        }))) {
        res.sendStatus(403);
        return;
    }
    res.locals.vehicle = p.vehicle;
    next();
});
driverRides.post("/", async (req, res) => {
    const start = point(req.body), driver = req.user._id, vehicle = res.locals.vehicle, startedAt = new Date();
    if (!start || !(await Vehicle.exists({ _id: vehicle, driver }))) {
        res.sendStatus(400);
        return;
    }
    const subscription = await Subscription.exists({
        driver,
        status: "active",
        startsAt: { $lte: startedAt },
        endsAt: { $gt: startedAt },
    });
    const trial = subscription
        ? null
        : await Trial.findOne({
            driver,
            $expr: { $gt: ["$allocated", "$used"] },
        }).sort({ createdAt: 1 });
    if (!subscription && !trial) {
        res.sendStatus(403);
        return;
    }
    try {
        const ride = await Ride.create({
            driver,
            vehicle,
            start,
            startedAt,
            status: "ongoing",
            rideId: randomUUID(),
            subscription: subscription?._id,
            trial: trial?._id,
        });
        res.status(201).json({ rideId: ride.rideId, startedAt });
    }
    catch (e) {
        if (e.code !== 11000)
            throw e;
        res.status(409).json({ message: "End the current ride first." });
    }
});
driverRides.post("/:id/end", async (req, res) => {
    const driver = req.user._id, end = point(req.body);
    const ride = await Ride.findOne({ rideId: req.params.id, driver }).select("+qrHash");
    if (!ride || !end) {
        res.sendStatus(400);
        return;
    }
    const qr = token(ride.rideId);
    if (ride.status === "ongoing") {
        const endedAt = new Date();
        if (endedAt <= ride.startedAt) {
            res.sendStatus(409);
            return;
        }
        if (ride.trial) {
            const grant = await Trial.findOneAndUpdate({
                _id: ride.trial,
                driver,
                consumedRides: { $ne: ride._id },
                $expr: { $lt: ["$used", "$allocated"] },
            }, { $inc: { used: 1 }, $addToSet: { consumedRides: ride._id } });
            if (!grant &&
                !(await Trial.exists({
                    _id: ride.trial,
                    driver,
                    consumedRides: ride._id,
                }))) {
                res.sendStatus(409);
                return;
            }
        }
        await Ride.updateOne({ _id: ride._id, status: "ongoing" }, {
            $set: {
                status: "completed",
                end,
                endedAt,
                durationSeconds: Math.floor((+endedAt - +ride.startedAt) / 1000),
                qrHash: hash(qr),
            },
        });
    }
    else if (ride.qrHash !== hash(qr)) {
        res.sendStatus(409);
        return;
    }
    if (await Review.exists({ ride: ride._id })) {
        res.json({ rideId: ride.rideId, submitted: true });
        return;
    }
    res.json({ rideId: ride.rideId, feedbackToken: qr });
});
driverRides.post("/:id/feedback-link", async (req, res) => {
    const ride = await Ride.findOne({
        rideId: req.params.id,
        driver: req.user._id,
        status: "completed",
    }).select("+qrHash");
    if (!ride) {
        res.status(404).json({ message: "Completed ride unavailable." });
        return;
    }
    if (await Review.exists({ ride: ride._id })) {
        res.status(409).json({ message: "Feedback already submitted." });
        return;
    }
    const feedbackToken = token(ride.rideId);
    if (hash(feedbackToken) !== ride.qrHash) {
        // Older demo fixtures stored a random hash without a corresponding printable token.
        if (!env.demo || !/^DEMO-\d+-\d+$/.test(ride.rideId)) {
            res
                .status(409)
                .json({ message: "The original feedback code is unavailable." });
            return;
        }
        await Ride.updateOne({ _id: ride._id, qrHash: ride.qrHash }, { $set: { qrHash: hash(feedbackToken) } });
    }
    res.json({ feedbackToken });
});
driverRides.get("/", async (req, res) => {
    const driver = req.user._id;
    const page = Number(req.query.page ?? 1);
    if (!Number.isSafeInteger(page) || page < 1 || page > 100000) {
        res.sendStatus(400);
        return;
    }
    const rides = await Ride.find({ driver })
        .sort({ startedAt: -1, _id: -1 })
        .skip((page - 1) * 25)
        .limit(25)
        .lean();
    const reviews = await Review.find({
        driver,
        ride: { $in: rides.map((r) => r._id) },
    })
        .select("ride status flagged ratings visibleAt comment")
        .lean();
    res.json({
        count: await Ride.countDocuments({ driver }),
        rides: rides.map((r) => {
            const review = reviews.find((v) => String(v.ride) === String(r._id));
            return {
                ...r,
                submitted: !!review,
                ...(review &&
                    review.status === "verified" &&
                    !review.flagged &&
                    review.visibleAt <= new Date() && {
                    ratings: review.ratings,
                    comment: review.comment,
                }),
            };
        }),
    });
});
passengerFeedback.post("/preview", async (req, res) => {
    const key = req.body?.feedbackToken;
    const ride = typeof key === "string" && /^[\w-]{43}$/.test(key)
        ? await Ride.findOne({ status: "completed", qrHash: hash(key) })
        : null;
    if (!ride) {
        res.status(404).json({ message: "This feedback link is invalid." });
        return;
    }
    if (await Review.exists({ ride: ride._id })) {
        res.json({ submitted: true });
        return;
    }
    const [driver, vehicle, badge] = await Promise.all([
        User.findById(ride.driver).select("name status +blockedAt"),
        Vehicle.findById(ride.vehicle).select("make registration"),
        DriverBadge.exists({ driver: ride.driver, state: "verified" }),
    ]);
    res.json({
        submitted: false,
        driver: driver?.name,
        verified: !!badge && driver?.status === "active" && !driver.blockedAt,
        vehicle: vehicle?.make,
        registration: vehicle?.registration,
        endedAt: ride.endedAt,
    });
});
passengerFeedback.post("/", async (req, res) => {
    const { feedbackToken, passengerName, passengerMobile, ratings, comment = "", } = req.body ?? {};
    if (typeof feedbackToken !== "string" ||
        !/^[\w-]{43}$/.test(feedbackToken) ||
        typeof passengerName !== "string" ||
        !passengerName.trim() ||
        passengerName.length > 100 ||
        typeof passengerMobile !== "string" ||
        !/^(?:[6-9]\d{9})$/.test(passengerMobile) ||
        typeof comment !== "string" ||
        comment.length > 2000 ||
        !metrics.every((k) => Number.isInteger(ratings?.[k]) && ratings[k] >= 1 && ratings[k] <= 5)) {
        res.sendStatus(400);
        return;
    }
    const ride = await Ride.findOne({
        status: "completed",
        qrHash: hash(feedbackToken),
    });
    if (!ride) {
        res.status(404).json({ message: "This feedback link is invalid." });
        return;
    }
    if (await Review.exists({ ride: ride._id })) {
        res.status(409).json({ message: "Feedback already submitted." });
        return;
    }
    const rules = await activeRules("review"), submittedAt = new Date();
    const dayIST = new Date(+submittedAt + 19800000).toISOString().slice(0, 10);
    const driver = ride.driver;
    const dailySlot = await Review.countDocuments({ driver, dayIST });
    if (!rules.id || dailySlot >= rules.values.dailyReviews) {
        res.status(409).json({
            message: "Daily feedback limit reached. Try again after midnight IST.",
        });
        return;
    }
    try {
        await Review.create({
            driver,
            ride: ride._id,
            rules: rules.id,
            dayIST,
            dailySlot,
            submittedAt,
            visibleAt: new Date(+submittedAt + 60000 * rules.values.visibilityMinutes),
            status: "pending",
            flagged: false,
            ratings: Object.fromEntries(metrics.map((k) => [k, ratings[k]])),
            comment: comment.trim(),
            passengerName,
            passengerMobile,
        });
        res.status(201).json({ submitted: true });
    }
    catch (e) {
        if (e.code !== 11000)
            throw e;
        res
            .status(409)
            .json({ message: "Feedback already received or daily limit reached." });
    }
});
//# sourceMappingURL=rides.js.map