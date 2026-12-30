import type { Request, Response } from "express";
import { Types } from "mongoose";
import Service, { visible } from "./Service.js";
import Plan from "../safar-suraksha/SafarSurakshaPlan.js";
import Application from "../safar-suraksha/SafarSurakshaApplication.js";
import { Plan as Rate, Subscription } from "../reviews/models.js";
import { Request as Bill, Payment } from "../finance/models.js";
import User from "../users/User.js";
import { integration } from "../finance/paymentController.js";
import { realisedMargin } from "#wahano-pricing";

class ComboSelectionError extends Error {}

type Product = InstanceType<typeof Service>;
type Item = { serviceId: string; planId?: string | null };
type Candidate = {
  _id: Types.ObjectId;
  code: string;
  commercePlanId?: unknown;
  validityDays?: number | null;
};
async function withPlans<T extends Candidate>(services: T[]) {
  const [plans, rates] = await Promise.all([
    Plan.find({ status: "active" })
      .select("serviceId serviceCode name validityDays")
      .lean(),
    Rate.find({ active: true }).select("service name days").lean(),
  ]);
  return services.map((s) => ({
    ...s,
    comboPlans:
      s.code === "REVIEW_RATING"
        ? rates
            .filter(
              (r) =>
                String(r.service) === String(s._id) &&
                (!s.commercePlanId ||
                  String(s.commercePlanId) === String(r._id)),
            )
            .map((r) => ({
              id: String(r._id),
              name: r.name + " · " + (s.validityDays ?? r.days) + " days",
            }))
        : plans
            .filter(
              (p) =>
                (!s.commercePlanId ||
                  String(s.commercePlanId) === String(p._id)) &&
                (p.serviceCode ?? "SAFAR_SURAKSHA") === s.code &&
                (!p.serviceId || String(p.serviceId) === String(s._id)),
            )
            .map((p) => ({
              id: String(p._id),
              name:
                p.name.en +
                ((s.validityDays ?? p.validityDays)
                  ? " · " + (s.validityDays ?? p.validityDays) + " days"
                  : ""),
            })),
  }));
}
const hex = (s: unknown) => typeof s === "string" && /^[a-f0-9]{24}$/.test(s);
export async function resolveItems(
  items: Item[] | null | undefined,
  selling: boolean,
) {
  if (
    !Array.isArray(items) ||
    items.length < 2 ||
    items.some(
      (i) => !hex(i?.serviceId) || (i.planId !== undefined && !hex(i.planId)),
    ) ||
    new Set(items.map((i) => i.serviceId)).size !== items.length
  )
    throw new ComboSelectionError(
      "Choose at least two different individual services.",
    );
  const members = await Service.find({
    _id: { $in: items.map((i) => i.serviceId) },
    serviceType: { $ne: "combo" },
    archived: { $ne: true },
  }).lean();
  const services =
    selling || items.some((i) => i.planId)
      ? await withPlans(members)
      : members.map((s) => ({ ...s, comboPlans: [] }));
  return items.map((i) => {
    const s = services.find((s) => String(s._id) === i.serviceId);
    if (!s || s.serviceType === "combo")
      throw new ComboSelectionError(
        "An included service is no longer available.",
      );
    const workflow = integration(s);
    // Preserve existing explicit bindings. New combos store only service IDs.
    const requiresPlan = workflow === "lawyered" || workflow === "subscription";
    const plan = i.planId
      ? s.comboPlans.find((p) => p.id === i.planId)
      : selling && requiresPlan && s.comboPlans.length === 1
        ? s.comboPlans[0]
        : undefined;
    if (!plan && (i.planId || (selling && requiresPlan)))
      throw new ComboSelectionError(
        !i.planId && s.comboPlans.length > 1
          ? "Multiple active plans found for " + s.name + ". Contact support."
          : "The included plan for " + s.name + " is inactive or unavailable.",
      );
    if (
      selling &&
      (!s.isActive ||
        s.comingSoon ||
        !s.purchaseEnabled ||
        (!workflow && s.serviceType === "third_party"))
    )
      throw new ComboSelectionError(s.name + " is unavailable for activation.");
    return {
      serviceId: i.serviceId,
      planId: plan?.id,
      workflow,
      name: s.name,
      label: s.name + (plan ? " — " + plan.name : ""),
      days: s.validityDays,
    };
  });
}
function total(s: Product) {
  if (s.pricePaise == null || s.gstPercent == null || !s.validityDays) return 0;
  return s.pricePaise + Math.round((s.pricePaise * s.gstPercent) / 100);
}
export async function comboPage(s: Product) {
  const items = await resolveItems(s.comboItems, true).catch(() => []);
  const amount = total(s);
  return {
    code: s.code,
    slug: s.slug,
    name: s.name,
    description: s.description,
    image: s.image,
    comingSoon: s.comingSoon,
    purchaseEnabled:
      s.purchaseEnabled &&
      !!items.length &&
      amount > 0 &&
      s.costPaise != null &&
      amount >= s.costPaise,
    combo: {
      safar: items.some((i) => i.workflow === "lawyered"),
      includes: items.map((i) => i.label),
    },
    plans: [
      {
        _id: s.id,
        slug: s.slug,
        name: { en: s.name },
        summary: { en: items.map((i) => i.label).join(" · ") },
        validityDays: s.validityDays,
        price: { totalAmount: amount / 100, gstPercent: s.gstPercent },
      },
    ],
  };
}
const available = (id: Types.ObjectId | string) =>
  Service.findOne({
    _id: id,
    ...visible(true),
    serviceType: "combo",
    purchaseEnabled: true,
    comingSoon: false,
  }).select("+costPaise");
export async function checkCombo(b: InstanceType<typeof Bill>, res: Response) {
  const s = await available(b.service);
  if (
    !s ||
    total(s) !== b.amountPaise ||
    !b.requestKey?.endsWith(":" + s.updatedAt.getTime())
  ) {
    res.status(409).json({
      message: "Combo changed or unavailable. Please reopen the service.",
    });
    return false;
  }
  try {
    const items = await resolveItems(s.comboItems, true);
    const review = items.find((i) => i.workflow === "subscription");
    if (review) {
      const { eligibleReviewPlan } = await import("../reviews/quotes.js");
      await eligibleReviewPlan(String(b.driver), String(review.planId));
    }
    return true;
  } catch (error) {
    comboFailure(error, res);
    return false;
  }
}
export async function startCombo(req: Request, res: Response) {
  const s = await available(String(req.params.id)),
    user = req.user!,
    driver = user._id;
  if (
    !s ||
    !total(s) ||
    s.costPaise == null ||
    s.gstPercent == null ||
    total(s) < s.costPaise
  ) {
    res
      .status(409)
      .json({ message: "Combo unavailable. Check pricing and validity." });
    return;
  }
  const amount = total(s),
    key = "combo:" + driver + ":" + s.id + ":" + s.updatedAt.getTime();
  // A catalog edit must not turn a repeated tap into a second paid purchase.
  const activeBill = await Bill.findOne({
    driver,
    service: s._id,
    status: "paid",
    "combo.0": { $exists: true },
  }).sort({ createdAt: -1 });
  if (activeBill) {
    const receipt = await Payment.findOne({
      request: activeBill._id,
      driver,
      status: "successful",
    }).select("verifiedAt");
    if (
      activeBill.comboPending?.length ||
      !receipt?.verifiedAt ||
      +receipt.verifiedAt +
        (activeBill.comboValidityDays ?? s.validityDays!) * 86400000 >
        Date.now()
    ) {
      res.json({ id: activeBill.id });
      return;
    }
    await Bill.updateOne(
      { _id: activeBill._id, requestKey: key },
      { $unset: { requestKey: 1 } },
    );
  }
  const previous = await Bill.findOne({ requestKey: key });
  if (previous && previous.status !== "cancelled") {
    res.json({ id: previous.id });
    return;
  }
  if (previous)
    await Bill.updateOne(
      { _id: previous._id, status: "cancelled", requestKey: key },
      { $unset: { requestKey: 1 } },
    );
  try {
    const items = await resolveItems(s.comboItems, true);
    for (const item of items) {
      item.days ??= s.validityDays;
      if (item.workflow === "lawyered") {
        const { prepareOrder } =
          await import("../safar-suraksha/safarSurakshaApplicationController.js");
        const { driver: details, plan } = await prepareOrder(
          { channel: "mobile", driver: req.body?.driver, planId: item.planId },
          user,
        );
        Object.assign(item, { details, plan: plan.toObject() });
      }
      if (item.workflow === "subscription") {
        const { eligibleReviewPlan } = await import("../reviews/quotes.js");
        const { row } = await eligibleReviewPlan(
          String(driver),
          String(item.planId),
        );
        Object.assign(item, { rate: row.toObject() });
      }
    }
    // The private snapshot freezes the exact plans validated before payment.
    const bill = await Bill.findOneAndUpdate(
      { requestKey: key },
      {
        $setOnInsert: {
          driver,
          service: s._id,
          requestedBy: driver,
          amountPaise: amount,
          costPaise: s.costPaise,
          marginRate: s.gstPercent,
          marginPaise: realisedMargin(amount, s.costPaise, s.gstPercent),
          purpose: s.name,
          instructions: items.map((i) => i.label).join("\n"),
          status: "pending",
          combo: items,
          comboValidityDays: s.validityDays,
          comboPending: items.map((i) => i.serviceId),
          history: [
            {
              status: "pending",
              actor: driver,
              at: new Date(),
              note: "Combo checkout",
            },
          ],
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true },
    ).orFail();
    res.json({ id: bill.id });
  } catch (e) {
    comboFailure(e, res);
  }
}
function comboFailure(e: unknown, res: Response) {
  res.status(409).json({
    message:
      e instanceof ComboSelectionError
        ? e.message
        : e instanceof Error &&
            ["ValidationError", "QuoteError"].includes(e.constructor.name) &&
            !("errors" in e)
          ? e.message
          : "Combo unavailable. Please refresh.",
  });
}
export async function activateCombo(id: string, driver: Types.ObjectId) {
  const until = new Date(Date.now() + 180000);
  const claim = await Bill.findOneAndUpdate(
    {
      _id: id,
      driver,
      status: "paid",
      "comboPending.0": { $exists: true },
      $or: [
        { activatingUntil: null },
        { activatingUntil: { $lt: new Date() } },
      ],
    },
    { $set: { activatingUntil: until } },
  );
  if (!claim)
    return (
      await Bill.findOne({ _id: id, driver, status: "paid" }).select(
        "comboPending",
      )
    )?.comboPending;
  try {
    return await provisionCombo(id, driver);
  } finally {
    await Bill.updateOne(
      { _id: id, activatingUntil: until },
      { $unset: { activatingUntil: 1 } },
    );
  }
}
async function provisionCombo(id: string, driver: Types.ObjectId) {
  const b = await Bill.findOne({
    _id: id,
    driver,
    status: "paid",
    "combo.0": { $exists: true },
  }).select("+combo");
  if (!b) return;
  const payment = await Payment.findOne({
    request: b._id,
    driver,
    service: b.service,
    status: "successful",
    amountPaise: b.amountPaise,
    application: null,
    subscription: null,
    gateway: "razorpay",
  });
  if (!payment?.verifiedAt || !payment.paymentId) return;
  const at = payment.verifiedAt;
  // Provision local access before calling the external provider.
  const items = [...b.combo].sort(
    (a, b) =>
      Number(a.workflow === "lawyered") - Number(b.workflow === "lawyered"),
  );
  for (const item of items) {
    if (!b.comboPending?.includes(item.serviceId)) continue;
    const key = "combo:" + id + ":" + item.serviceId;
    try {
      if (item.workflow === "subscription") {
        const { grantSubscription } =
          await import("../reviews/subscriptions.js");
        const sub = await Subscription.findOneAndUpdate(
          { requestKey: key },
          {
            $setOnInsert: {
              driver,
              plan: item.planId,
              terms: item.rate,
              discountPercent: 0,
              status: "pending",
              pendingDriver: driver,
              settlingAt: at,
            },
          },
          { upsert: true, returnDocument: "after", runValidators: true },
        ).orFail();
        if (sub.status !== "pending" && sub.status !== "active") continue;
        if (sub.status === "pending")
          await grantSubscription(sub._id, driver, at, item.rate.days);
      } else if (item.workflow === "lawyered") {
        const { saveApplication } =
          await import("../safar-suraksha/safarSurakshaApplicationController.js");
        const { syncApplicationToLawyered } =
          await import("../../integrations/lawyered/lawyeredService.js");
        const app =
          (await Application.findOne({ freeKey: key })) ??
          (await saveApplication(
            {
              driver: item.details,
              existingUser: await User.findById(driver).orFail(),
              plan: Plan.hydrate(item.plan),
              couponSnapshot: null,
              subtotalAmount: 0,
              totalAmount: 0,
              gstPercent: 0,
              gstAmount: 0,
            },
            null,
            key,
          ));
        if (
          app.lawyered.status !== "synced" &&
          (await syncApplicationToLawyered(app._id)) !== "synced"
        )
          continue;
      } else if (item.workflow === "manual_badge") {
        const { submitBadge } = await import("../drivers/badges.js");
        const { DriverBadge } = await import("../drivers/badgeModel.js");
        if (
          !(await DriverBadge.exists({
            driver,
            state: { $in: ["pending", "verified"] },
          }))
        )
          await submitBadge(driver, {
            _id: new Types.ObjectId(item.serviceId),
            name: item.name,
          });
      }
      await Bill.updateOne(
        { _id: id, comboPending: item.serviceId },
        {
          $pull: { comboPending: item.serviceId },
          $push: {
            history: {
              actor: driver,
              status: "included",
              note: item.label,
              at: new Date(),
            },
          },
        },
      );
    } catch {
      console.warn("Combo item pending", id, item.serviceId);
    }
  }
  return (await Bill.findById(id).orFail()).comboPending ?? [];
}
