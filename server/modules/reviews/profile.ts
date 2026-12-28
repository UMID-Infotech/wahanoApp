import {
  ensurePublicReviewCode,
  qualifiesForPublicProfile,
} from "./publicLink.js";
import express from "express";
import User, { type UserDocument } from "../users/User.js";
import { Profile, Vehicle } from "../operations/models.js";
import { DriverBadge } from "../drivers/badgeModel.js";
import { isRestricted, mobile } from "../operations/accessPolicy.js";
import { Review, Ride } from "./models.js";
import { env } from "../../config/env.js";

export const ownReviewProfile = express.Router();
export const publicReviewProfile = express.Router();
for (const router of [ownReviewProfile, publicReviewProfile]) {
  router.use((_req, res, next) => {
    res.set({
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "Referrer-Policy": "no-referrer",
    });
    next();
  });
}
const userFields =
  "name phone status driverProfile.photoUrl driverProfile.birthDate driverProfile.experienceYears driverProfile.city driverProfile.state driverProfile.about +driverProfile.publicReviewCode +blockedAt";
const codePattern = /^[a-f0-9-]{36}$/;
const pageSize = 25;
function imageKitUrl(value?: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      url.hostname === "ik.imagekit.io" &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}
function ageFrom(date?: Date) {
  if (!date || !Number.isFinite(+date)) return null;
  const now = new Date();
  const years =
    now.getUTCFullYear() -
    date.getUTCFullYear() -
    Number(
      now.getUTCMonth() < date.getUTCMonth() ||
        (now.getUTCMonth() === date.getUTCMonth() &&
          now.getUTCDate() < date.getUTCDate()),
    );
  return years >= 18 && years <= 120 ? years : null;
}
function nameForReview(name?: string) {
  const [first, last] = (name ?? "").trim().split(/\s+/);
  return first ? first + (last ? " " + last[0] + "." : "") : "Customer";
}
export async function readReviewProfile(
  user: UserDocument,
  page: number,
  owner: boolean,
) {
  const driver = user._id;
  const details = user.driverProfile;
  // The same existing moderation/visibility policy as ride history. Synthetic
  // local fixtures are excluded from every production response.
  const filter = {
    driver,
    status: "verified",
    flagged: { $ne: true },
    visibleAt: { $lte: new Date() },
    "ratings.overall": { $in: [1, 2, 3, 4, 5] },
    ...(env.isProduction
      ? { passengerName: { $not: /^LOCAL TEST REVIEW / } }
      : {}),
  };
  const [profile, badge, completedTrips, groups, reviews] = await Promise.all([
    Profile.findOne({ driver }).select("vehicle status active").lean(),
    DriverBadge.exists({ driver, state: "verified" }),
    Ride.countDocuments({
      driver,
      status: "completed",
      ...(env.isProduction
        ? { rideId: { $not: /^LOCAL-REVIEW-FIXTURE-/ } }
        : {}),
    }),
    Review.aggregate<{ _id: number; count: number }>([
      { $match: filter },
      { $group: { _id: "$ratings.overall", count: { $sum: 1 } } },
    ]),
    Review.find(filter)
      .select("ratings.overall comment submittedAt +passengerName")
      .sort({ submittedAt: -1, _id: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
  ]);
  const vehicles = await Vehicle.find({ driver })
    .select(
      "make category model colour seats registration showRegistration publicPhotos publicVideo front rear left right",
    )
    .lean();
  const publicVehicles = vehicles.map((vehicle) => {
    const slots =
      vehicle.publicPhotos instanceof Map
        ? Array.from(vehicle.publicPhotos.values())
        : Object.values(vehicle.publicPhotos ?? {});
    return {
      id: String(vehicle._id),
      make: vehicle.make,
      category: vehicle.category,
      model: vehicle.model ?? null,
      colour: vehicle.colour ?? null,
      seats: vehicle.seats ?? null,
      registration: vehicle.showRegistration ? vehicle.registration : null,
      photos: (vehicle.publicPhotos
        ? slots.map((item) => imageKitUrl(item.url))
        : [vehicle.front, vehicle.rear, vehicle.left, vehicle.right].map(
            imageKitUrl,
          )
      ).filter((item): item is string => Boolean(item)),
      video: imageKitUrl(vehicle.publicVideo?.url),
    };
  });
  const primary =
    publicVehicles.find((vehicle) => vehicle.id === String(profile?.vehicle)) ??
    publicVehicles[0] ??
    null;
  const distribution = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: groups.find((g) => g._id === stars)?.count ?? 0,
  }));
  const total = distribution.reduce((sum, row) => sum + row.count, 0);
  const average = total
    ? Math.round(
        (distribution.reduce((sum, row) => sum + row.count * row.stars, 0) /
          total) *
          10,
      ) / 10
    : null;
  const number = mobile(user.phone ?? "");
  return {
    name: user.name,
    photo: imageKitUrl(details?.photoUrl),
    age: ageFrom(details?.birthDate),
    experienceYears: details?.experienceYears ?? null,
    city: details?.city ?? null,
    state: details?.state ?? null,
    about: details?.about ?? null,
    verified: Boolean(badge),
    completedTrips,
    average,
    total,
    distribution,
    vehicle: primary,
    vehicles: publicVehicles,
    reviews: reviews.map((row) => ({
      id: String(row._id),
      name: nameForReview(row.passengerName),
      stars: row.ratings?.overall,
      comment: row.comment ?? "",
      submittedAt: row.submittedAt,
    })),
    page,
    hasMore: page * pageSize < total,
    ...(owner
      ? { publicCode: details?.publicReviewCode ?? null }
      : { phone: /^[6-9]\d{9}$/.test(number) ? number : null }),
  };
}
function pageNumber(value: unknown) {
  const n = Number(value ?? 1);
  return Number.isSafeInteger(n) && n >= 1 && n <= 10000 ? n : null;
}
ownReviewProfile.get("/", async (req, res) => {
  const page = pageNumber(req.query.page);
  if (!page) {
    res.sendStatus(400);
    return;
  }
  const user = await User.findById(req.user!._id).select(userFields);
  if (!user) {
    res.sendStatus(404);
    return;
  }
  const code = await ensurePublicReviewCode(user._id);
  const result = await readReviewProfile(user, page, true);
  res.json({ ...result, publicCode: code });
});
// Compatibility for older installed clients: no manual creation or consent gate.
ownReviewProfile.post("/share", async (req, res) => {
  const publicCode = await ensurePublicReviewCode(req.user!._id);
  if (!publicCode) {
    res
      .status(403)
      .json({
        message: "Purchase Review & Rating or receive ride allocation first.",
      });
    return;
  }
  res.json({ publicCode });
});
publicReviewProfile.get("/:code", async (req, res) => {
  const page = pageNumber(req.query.page),
    code = req.params.code;
  if (!page || !codePattern.test(code)) {
    res.sendStatus(404);
    return;
  }
  const user = await User.findOne({
    role: "driver",
    status: "active",
    "driverProfile.publicReviewCode": code,
  }).select(userFields);
  if (
    !user ||
    user.blockedAt ||
    (await isRestricted(user.phone)) ||
    !(await qualifiesForPublicProfile(user._id))
  ) {
    res.status(404).json({ message: "Driver profile unavailable." });
    return;
  }
  res.json(await readReviewProfile(user, page, false));
});
