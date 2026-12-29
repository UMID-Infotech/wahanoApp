import { randomUUID } from "node:crypto";
import type { Types } from "mongoose";
import User from "../users/User.js";
import { Subscription, Trial } from "./models.js";
import { isRestricted } from "../operations/accessPolicy.js";

export async function qualifiesForPublicProfile(
  driver: Types.ObjectId | string,
) {
  // Historical successful purchases and allocated rides count forever;
  // pending/failed checkout never qualifies. Exhausted rides still count.
  const [paid, allocated] = await Promise.all([
    Subscription.exists({ driver, status: { $in: ["active", "expired"] } }),
    Trial.exists({ driver, allocated: { $gt: 0 } }),
  ]);
  return Boolean(paid || allocated);
}
export async function ensurePublicReviewCode(driver: Types.ObjectId | string) {
  const owner = await User.findOne({
    _id: driver,
    role: "driver",
    status: "active",
  }).select("phone +blockedAt +driverProfile.publicReviewCode");
  if (
    !owner ||
    owner.blockedAt ||
    (await isRestricted(owner.phone)) ||
    !(await qualifiesForPublicProfile(driver))
  )
    return null;
  if (owner.driverProfile?.publicReviewCode)
    return owner.driverProfile.publicReviewCode;
  await User.updateOne(
    {
      _id: driver,
      role: "driver",
      status: "active",
      "driverProfile.publicReviewCode": { $in: [null, ""] },
    },
    { $set: { "driverProfile.publicReviewCode": randomUUID() } },
  );
  const user = await User.findById(driver).select(
    "+driverProfile.publicReviewCode",
  );
  return user?.driverProfile?.publicReviewCode ?? null;
}
