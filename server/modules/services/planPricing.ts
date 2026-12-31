import Service from "./Service.js";
import { safarOnly } from "../safar-suraksha/planContent.js";
import type { RequestHandler } from "express";
import { isObjectIdOrHexString } from "mongoose";
import Safar, {
  calculateTotalWithGst,
} from "../safar-suraksha/SafarSurakshaPlan.js";
import { Activity } from "../operations/models.js";

// Only update commercial terms. Images, translations, publication and provider links stay intact.
export const updateSafarPrice: RequestHandler = async (req, res) => {
  const {
    pricePaise,
    costPaise,
    gstPercent,
    validityDays,
    updatedAt,
    confirmFinalPrice,
  } = req.body ?? {};
  if (
    !isObjectIdOrHexString(req.params.id) ||
    (confirmFinalPrice !== undefined &&
      typeof confirmFinalPrice !== "boolean") ||
    ![pricePaise, costPaise].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= 1000000000,
    ) ||
    !Number.isFinite(gstPercent) ||
    gstPercent < 0 ||
    gstPercent > 100 ||
    !Number.isSafeInteger(validityDays) ||
    validityDays < 1 ||
    validityDays > 36500 ||
    typeof updatedAt !== "string" ||
    !Number.isFinite(Date.parse(updatedAt))
  ) {
    res
      .status(400)
      .json({ message: "Check the plan, amounts, GST and validity." });
    return;
  }
  if (
    await Service.exists({
      $or: [
        { commercePlanId: req.params.id },
        { code: "SAFAR_SURAKSHA", archived: { $ne: true } },
      ],
    })
  ) {
    res
      .status(409)
      .json({ message: "Manage commercial terms in Manage Services." });
    return;
  }
  const amount = pricePaise / 100;
  const plan = await Safar.findOneAndUpdate(
    { ...safarOnly, _id: req.params.id, updatedAt: new Date(updatedAt) },
    {
      $set: {
        "price.amount": amount,
        "price.gstPercent": gstPercent,
        "price.totalAmount": calculateTotalWithGst(amount, gstPercent),
        ...(confirmFinalPrice === true ? { "price.isPlaceholder": false } : {}),
        purchaseCostPaise: costPaise,
        validityDays,
      },
    },
    { runValidators: true, returnDocument: "after" },
  ).select("_id updatedAt price validityDays +purchaseCostPaise");
  if (!plan) {
    res.status(409).json({
      message:
        "Plan changed or unavailable. Reopen the service and check the latest price.",
    });
    return;
  }
  res.json({ plan });
};
type Snapshot = {
  price?: { amount?: number; gstPercent?: number; isPlaceholder?: boolean };
  purchaseCostPaise?: number;
  costPaise?: number;
  pricePaise?: number;
  gstPercent?: number;
  days?: number;
  validityDays?: number;
};
function terms(s?: Snapshot | null) {
  return {
    pricePaise:
      s?.price?.amount != null
        ? Math.round(s.price.amount * 100)
        : s?.pricePaise,
    costPaise: s?.purchaseCostPaise ?? s?.costPaise,
    gstPercent: s?.price?.gstPercent ?? s?.gstPercent,
    validityDays: s?.validityDays ?? s?.days,
    isPlaceholder: s?.price?.isPlaceholder,
  };
}
export const priceHistory: RequestHandler = async (req, res) => {
  const { module, id } = req.params;
  if (
    !["services", "plans", "review-prices"].includes(String(module)) ||
    !isObjectIdOrHexString(id)
  ) {
    res.sendStatus(400);
    return;
  }
  const entries = await Activity.find({ module, subjectId: id })
    .select("at identity before after")
    .sort({ at: -1 })
    .lean();
  const history = entries
    .map((e) => ({
      at: e.at,
      identity: e.identity,
      before: terms(e.before as Snapshot),
      after: terms(e.after as Snapshot),
    }))
    .filter((e) => JSON.stringify(e.before) !== JSON.stringify(e.after))
    .slice(0, 50);
  res.set("Cache-Control", "private, no-store").json({ history });
};
