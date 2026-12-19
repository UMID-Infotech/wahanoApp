import { alertAdmin } from "../notifications/business.js";
import type { RequestHandler } from "express";
import { isObjectIdOrHexString, type Types } from "mongoose";
import { DriverBadge } from "./badgeModel.js";
import Service, { visible } from "../services/Service.js";
import { isRestricted } from "../operations/accessPolicy.js";

const conflict = {
  message: "Badge status changed. Refresh the profile and try again.",
};
export const readBadge: RequestHandler = async (req, res) => {
  const badge = await DriverBadge.findOne({ driver: req.user!._id })
    .select("state updatedAt")
    .lean();
  res.json({ state: badge?.state ?? "none", updatedAt: badge?.updatedAt });
};
export const requestBadge: RequestHandler = async (req, res) => {
  const driver = req.user!._id;
  const id: unknown = req.body?.serviceId;
  const service =
    typeof id === "string" &&
    isObjectIdOrHexString(id) &&
    (await Service.findOne({
      _id: id,
      ...visible(req.body?.channel !== "web"),
      ...(req.body?.channel === "web"
        ? {
            integration: { $in: [null, "verification"] },
            serviceType: { $in: [null, "wahano"] },
            code: { $nin: ["SAFAR_SURAKSHA", "REVIEW_RATING"] },
            purchaseEnabled: true,
          }
        : {}),
      comingSoon: { $ne: true },
      badgeRequests: true,
    })
      .select("name")
      .lean<{ _id: Types.ObjectId; name: string }>());
  if (!service || (await isRestricted(req.user!.phone))) {
    res.status(409).json({ message: "Badge requests unavailable." });
    return;
  }
  try {
    const badge = await DriverBadge.findOneAndUpdate(
      { driver, state: { $nin: ["pending", "verified"] } },
      {
        $set: { state: "pending" },
        $inc: { revision: 1 },
        $push: {
          history: {
            state: "pending",
            by: driver,
            at: new Date(),
            service: service._id,
            serviceName: service.name,
          },
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true },
    );
    if (badge)
      await alertAdmin(
        "badge.requested",
        badge.id + ":" + badge.revision,
        "Verified Driver request",
        "Drivers → Open driver " + String(driver),
        { name: service.name },
      );
    res.status(201).json({ state: badge?.state });
  } catch (e) {
    if ((e as { code?: number }).code !== 11000) throw e;
    const current = await DriverBadge.findOne({ driver }).select("state");
    if (current?.state === "pending") {
      res.json({ state: "pending" });
      return;
    }
    res
      .status(409)
      .json({ message: "Badge already assigned or request changed." });
  }
};
export const decideBadge: RequestHandler = async (req, res) => {
  const driver = req.params.id;
  const { state, revision } = req.body ?? {};
  if (
    !["verified", "rejected", "removed"].includes(state) ||
    !Number.isSafeInteger(revision) ||
    revision < 0
  ) {
    res.status(400).json({ message: "Invalid badge decision." });
    return;
  }
  const prior = await DriverBadge.findOne({ driver }).select("state revision");
  if (
    (prior?.revision ?? 0) !== revision ||
    (state === "rejected" && prior?.state !== "pending") ||
    (state === "removed" && prior?.state !== "verified") ||
    prior?.state === state
  ) {
    res.status(409).json(conflict);
    return;
  }
  try {
    const result = await DriverBadge.findOneAndUpdate(
      { driver, revision },
      {
        $set: { state },
        $inc: { revision: 1 },
        $push: { history: { by: req.user!._id, at: new Date(), state } },
      },
      { upsert: !prior, returnDocument: "after", runValidators: true },
    );
    if (!result) {
      res.status(409).json(conflict);
      return;
    }
    res.locals.change = {
      target: driver,
      subjectId: driver,
      before: { badge: prior?.state ?? "none" },
      after: { badge: state },
    };
    res.json({ state, revision: result.revision });
  } catch (e) {
    if ((e as { code?: number }).code !== 11000) throw e;
    res.status(409).json(conflict);
  }
};
