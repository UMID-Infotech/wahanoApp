import { assignCommission } from "../agents/agentCommission.js";
import { releaseCoupon } from "../coupons/redemptions.js";
import { hasDriverOtp } from "../../middleware/authMiddleware.js";
import { marginQuote } from "#wahano-pricing";
import {
  dispatch,
  openOrder,
  matchesPayment,
} from "../finance/paymentController.js";
import { alertAdmin } from "../notifications/business.js";
import express, { type RequestHandler } from "express";
import { Types } from "mongoose";
import { createHash } from "node:crypto";
import { env } from "../../config/env.js";
import * as razorpay from "../../integrations/razorpay/razorpayService.js";
import {
  Request as Bill,
  Payment,
  acceptServiceTerms,
  requireTerms,
} from "./models.js";
import { Notification } from "../operations/models.js";
import { isRestricted } from "../operations/accessPolicy.js";
import { activeRules } from "../rules/rules.js";
import User from "../users/User.js";
import Service from "../services/Service.js";

export const adminRequests = express.Router();
export const driverRequests = express.Router();
const valid = (s: unknown): s is string =>
  typeof s === "string" && /^[a-f0-9]{24}$/.test(s);
// Collection-only requests may reference any service, without activating it.
const active = { role: "driver", status: "active", blockedAt: null } as const;
const event = (status: string, actor: Types.ObjectId, note: string) => ({
  status,
  actor,
  note,
  at: new Date(),
});
type BillDoc = InstanceType<typeof Bill>;
async function notify(b: BillDoc) {
  const id = createHash("sha256")
    .update("request:" + b.id + ":" + b.status)
    .digest("hex")
    .slice(0, 24);
  const service = await Service.findById(b.service).select("name").lean();
  const body =
    "Payment request · " +
    (service?.name ?? "Service") +
    " · ₹" +
    (b.amountPaise / 100).toFixed(2) +
    " · " +
    b.purpose +
    " · " +
    b.status;
  await Notification.updateOne(
    { _id: id },
    {
      $setOnInsert: {
        user: b.driver,
        event:
          b.status === "pending"
            ? "payment_request"
            : "payment_request_" + b.status,
        request: b._id,
        body,
      },
    },
    { upsert: true },
  );
}
for (const router of [adminRequests, driverRequests]) {
  router.use((_req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
  });
  router.param("id", (_req, res, next, id) => {
    if (valid(id)) next();
    else res.status(400).json({ message: "Invalid request." });
  });
}
const list: RequestHandler = async (req, res) => {
  const driver = req.user!.role === "driver" ? req.user!._id : undefined;
  const rows = await Bill.find(driver ? { driver } : {})
    .select(
      "comboPending driver service purpose amountPaise status instructions createdAt history.at history.status history.note history.paymentId history.orderId orderReady",
    )
    .populate("service", "name")
    .sort({ createdAt: -1 })
    .lean();
  if (driver) {
    const notifications = await Notification.find({
      user: driver,
      request: { $ne: null },
    })
      .select("request event body createdAt readAt")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ rows, notifications });
    return;
  }
  const [drivers, services, existing] = await Promise.all([
    User.find(active).select("name phone").sort({ name: 1 }).lean(),
    Service.find({ archived: { $ne: true } })
      .select(
        req.user!.role === "admin" ||
          req.user!.reviewPermissions?.includes("profit")
          ? "name isActive comingSoon pricePaise +costPaise gstPercent"
          : "name isActive comingSoon",
      )
      .sort({ name: 1 })
      .lean(),
    Payment.distinct("request", { request: { $ne: null } }),
  ]);
  const ordered = new Set(existing.map(String));
  res.json({
    rows: rows.map((r) => ({
      ...r,
      orderReady: r.orderReady || ordered.has(String(r._id)),
    })),
    drivers,
    services,
  });
};
adminRequests.get("/", list);
driverRequests.get("/", list);
driverRequests.post("/combo/:id", async (req, res) => {
  if (!hasDriverOtp(res)) return;
  const { startCombo } = await import("../services/combo.js");
  await startCombo(req, res);
});
driverRequests.post("/:id/activate", async (req, res) => {
  const { activateCombo } = await import("../services/combo.js");
  const pending = await activateCombo(String(req.params.id), req.user!._id);
  if (!pending) {
    res.status(404).json({ message: "Paid combo unavailable." });
    return;
  }
  res.json({ pending });
});
adminRequests.post("/", async (req, res) => {
  const {
    driver,
    service,
    amountPaise,
    costPaise,
    marginPaise,
    marginRate,
    purpose,
    instructions = "",
    requestKey,
  } = req.body ?? {};
  const quote = marginQuote(costPaise, marginPaise, marginRate);
  if (
    !quote ||
    quote.amount !== amountPaise ||
    !valid(driver) ||
    !valid(service) ||
    !Number.isSafeInteger(amountPaise) ||
    amountPaise <= 0 ||
    typeof purpose !== "string" ||
    !purpose.trim() ||
    purpose.length > 150 ||
    typeof instructions !== "string" ||
    instructions.length > 1000 ||
    typeof requestKey !== "string" ||
    !/^[a-zA-Z0-9_-]{16,80}$/.test(requestKey)
  ) {
    res.status(400).json({
      message:
        "Check the driver, service, cost, margin, GST rate, positive total and purpose.",
    });
    return;
  }
  const user = await User.findOne({ _id: driver, ...active }).select("phone");
  if (
    !user ||
    (await isRestricted(user.phone)) ||
    !(await Service.exists({ _id: service, archived: { $ne: true } }))
  ) {
    res.status(409).json({ message: "Driver or service unavailable." });
    return;
  }
  const actor = req.user!._id;
  const key = String(actor) + ":" + requestKey;
  const values = {
    driver,
    service,
    amountPaise: quote.amount,
    costPaise,
    marginPaise,
    marginRate,
    purpose: purpose.trim(),
    instructions: instructions.trim(),
  };
  const bill = await Bill.findOneAndUpdate(
    { requestKey: key },
    {
      $setOnInsert: {
        ...values,
        status: "pending",
        requestedBy: actor,
        history: [event("pending", actor, "Requested")],
      },
    },
    { upsert: true, returnDocument: "after", runValidators: true },
  ).orFail();
  if (
    Object.entries(values).some(([k, v]) => String(bill.get(k)) !== String(v))
  ) {
    res.status(409).json({ message: "Request key already used." });
    return;
  }
  await notify(bill);
  res.locals.change = {
    subjectId: bill._id,
    target: bill.id,
    after: { status: bill.status, amountPaise },
  };
  res.json({ id: bill.id, status: bill.status });
});
adminRequests.post("/:id/cancel", async (req, res) => {
  const id = req.params.id;
  // Once an order is payable, cancelling locally cannot revoke the gateway order.
  if (!(await Payment.exists({ request: id }))) {
    const bill = await Bill.findOneAndUpdate(
      {
        _id: id,
        status: "pending",
        orderReady: { $ne: true },
        orderingUntil: null,
      },
      {
        $set: { status: "cancelled" },
        $push: {
          history: event(
            "cancelled",
            req.user!._id,
            "Cancelled before checkout",
          ),
        },
      },
      { returnDocument: "after" },
    );
    if (bill) {
      await notify(bill);
      res.json({ status: bill.status });
      return;
    }
  }
  res.status(409).json({
    message: "Only pending requests without a gateway order can be cancelled.",
  });
});
// Keep the provider boundary injectable for isolated, offline contract tests.
export function checkoutRoutes(gateway: typeof razorpay) {
  const router = express.Router();
  router.param("id", (_req, res, next, id) => {
    if (valid(id)) next();
    else res.status(400).json({ message: "Invalid request." });
  });
  router.post("/:id/order", requireTerms, async (req, res) => {
    const driver = req.user!._id,
      id = req.params.id;
    const bill = await Bill.findOne({
      _id: id,
      driver,
      status: { $in: ["pending", "failed"] },
    }).select("+comboCoupon");
    if (!bill) {
      res.status(404).json({ message: "Request unavailable." });
      return;
    }
    if (!acceptServiceTerms(req, res, String(bill.service))) return;
    if (bill.comboPending?.length) {
      if (!hasDriverOtp(res)) return;
      const { checkCombo } = await import("../services/combo.js");
      if (!(await checkCombo(bill, res))) return;
    }
    if (!gateway.isRazorpayConfigured()) {
      res.status(503).json({ message: "Payment gateway unavailable." });
      return;
    }
    const service = await Service.exists({
      _id: bill.service,
      archived: { $ne: true },
    });
    if (!service || (await isRestricted(req.user!.phone))) {
      res.status(409).json({ message: "Checkout unavailable." });
      return;
    }
    let p = await Payment.findOne({ request: id });
    if (!p) {
      const rule = await activeRules("wallet").catch((error: unknown) => {
        if (error instanceof Error && "status" in error && error.status === 409)
          return null;
        throw error;
      });
      if (!rule?.id) {
        res.status(409).json({
          message:
            "Wallet rules are missing or invalid. Please contact support.",
        });
        return;
      }
      const lease = new Date(Date.now() + 120000);
      const claimed = await Bill.findOneAndUpdate(
        {
          _id: id,
          driver,
          status: "pending",
          orderReady: { $ne: true },
          $or: [
            { orderingUntil: null },
            { orderingUntil: { $lt: new Date() } },
          ],
        },
        { $set: { orderingUntil: lease } },
      );
      if (!claimed) {
        res
          .status(409)
          .json({ message: "Checkout already started. Refresh requests." });
        return;
      }
      try {
        const order = await openOrder(
          { request: bill._id },
          {
            amountInPaise: bill.amountPaise,
            receipt: "req_" + id,
          },
          gateway.createRazorpayOrder,
        );
        if (
          !order.id ||
          order.amount !== bill.amountPaise ||
          order.currency !== "INR"
        )
          throw new Error("Invalid order");
        // A stable ledger ID prevents a second payable record after a lost response.
        p = await Payment.create({
          _id: bill._id,
          request: bill._id,
          driver,
          service: bill.service,
          source: bill.comboCoupon?.source ?? "direct",
          partner: bill.comboCoupon?.partner,
          rules: rule.id,
          gateway: "razorpay",
          orderId: order.id,
          recoveryAt: new Date(Date.now() + 30000),
          status: "pending",
          pricePaise: bill.amountPaise + (bill.comboCoupon?.discountPaise ?? 0),
          amountPaise: bill.amountPaise,
          discountPaise: bill.comboCoupon?.discountPaise ?? 0,
          walletPaise: 0,
          taxPaise: 0,
          costPaise: bill.costPaise ?? 0,
          commissionPaise: 0,
        });
        await Bill.updateOne(
          { _id: id, orderReady: { $ne: true } },
          {
            $unset: { orderingUntil: 1 },
            $set: { orderReady: true },
            $push: {
              history: {
                ...event("pending", driver, "Checkout opened"),
                orderId: order.id,
              },
            },
          },
        );
      } catch {
        await Bill.updateOne(
          { _id: id, orderingUntil: lease },
          {
            $unset: { orderingUntil: 1 },
            $push: { history: event("pending", driver, "Order unavailable") },
          },
        );
        res
          .status(502)
          .json({ message: "Unable to open order. Refresh and retry." });
        return;
      }
    }
    if (
      !["pending", "failed"].includes(p.status) ||
      String(p.driver) !== String(driver) ||
      String(p.service) !== String(bill.service) ||
      p.amountPaise !== bill.amountPaise ||
      p.gateway !== "razorpay"
    ) {
      res.status(409).json({ message: "Order unavailable." });
      return;
    }
    await Payment.updateOne(
      {
        _id: p._id,
        driver,
        request: id,
        status: { $in: ["pending", "failed"] },
      },
      { $push: { termsAcceptances: res.locals.termsAcceptance } },
    ).orFail();
    res.json({
      orderId: p.orderId,
      keyId: env.RAZORPAY_KEY_ID,
      amount: p.amountPaise,
      currency: "INR",
    });
  });
  // A failed checkout callback has no signature. It can only report a
  // gateway-confirmed failure, never authorize capture or settle a bill.
  const reconcile =
    (failureOnly: boolean): RequestHandler =>
    async (req, res) => {
      const driver = req.user!._id,
        id = req.params.id;
      const {
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: signature,
      } = req.body ?? {};
      if (
        typeof orderId !== "string" ||
        typeof paymentId !== "string" ||
        !/^pay_[a-zA-Z0-9]+$/.test(paymentId) ||
        (!failureOnly &&
          (typeof signature !== "string" ||
            !gateway.isValidPaymentSignature(orderId, paymentId, signature)))
      ) {
        res.status(400).json({ message: "Invalid payment signature." });
        return;
      }
      try {
        const status = await settleBill(
          driver,
          String(id),
          orderId,
          paymentId,
          failureOnly,
          gateway,
        );
        res.json({ status });
      } catch (error) {
        if (!(error instanceof BillCheckError)) throw error;
        res.status(error.status).json({ message: error.message });
      }
    };
  router.post("/:id/verify", reconcile(false));
  router.post("/:id/failure", reconcile(true));
  return router;
}
driverRequests.use(checkoutRoutes(razorpay));

class BillCheckError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function settleBill(
  driver: Types.ObjectId,
  id: string,
  orderId: string,
  paymentId: string,
  failureOnly = false,
  gateway: typeof razorpay = razorpay,
) {
  const b = await Bill.findOne({
    _id: id,
    driver,
    status: { $ne: "cancelled" },
  }).select("+comboCoupon");
  const p =
    b &&
    (await Payment.findOne({
      request: id,
      subscription: null,
      application: null,
      driver,
      orderId,
      service: b.service,
      amountPaise: b.amountPaise,
      gateway: "razorpay",
    }));
  if (!p || !b) {
    throw new BillCheckError(404, "Order unavailable.");
  }
  if (failureOnly && p.status === "successful") {
    throw new BillCheckError(
      409,
      "Payment already confirmed. Refresh the request.",
    );
  }
  let status = "paid";
  if (p.status === "successful") {
    if (p.paymentId !== paymentId || !p.verifiedAt) {
      throw new BillCheckError(409, "Payment mismatch.");
    }
  } else {
    let result;
    try {
      result = await gateway.fetchRazorpayPayment(paymentId);
      if (failureOnly && result.status !== "failed") {
        throw new BillCheckError(
          409,
          "Failure not confirmed. Refresh the request.",
        );
      }
      // Never call capture until the gateway confirms ownership, currency and amount.
      if (
        result.status === "authorized" &&
        matchesPayment(result, paymentId, orderId, b.amountPaise)
      ) {
        const until = new Date(Date.now() + 120000);
        const lease = await Bill.findOneAndUpdate(
          {
            _id: b._id,
            driver,
            status: { $in: ["pending", "failed"] },
            $or: [
              { capturingUntil: null },
              { capturingUntil: { $lt: new Date() } },
            ],
          },
          { $set: { capturingUntil: until } },
        );
        if (!lease) {
          throw new BillCheckError(409, "Check the current payment status.");
        }
        try {
          const current = await gateway.fetchRazorpayPayment(paymentId);
          result =
            current.status === "authorized" &&
            matchesPayment(current, paymentId, orderId, b.amountPaise)
              ? await gateway.captureRazorpayPayment(paymentId, b.amountPaise)
              : current;
        } finally {
          await Bill.updateOne(
            { _id: id, capturingUntil: until },
            { $unset: { capturingUntil: 1 } },
          );
        }
      }
    } catch (error) {
      if (error instanceof BillCheckError) throw error;
      throw new BillCheckError(502, "Verification unavailable. Retry later.");
    }
    if (
      !matchesPayment(result, paymentId, orderId, b.amountPaise) ||
      result.amount_refunded ||
      !["captured", "failed"].includes(result.status)
    ) {
      throw new BillCheckError(409, "Payment not confirmed.");
    }
    status = result.status === "captured" ? "paid" : "failed";
    const updated = await Payment.updateOne(
      { _id: p._id, status: { $in: ["pending", "failed"] } },
      {
        $set:
          status === "paid"
            ? { status: "successful", paymentId, verifiedAt: new Date() }
            : { status: "failed" },
      },
    );
    if (
      !updated.matchedCount &&
      !(await Payment.exists({
        _id: p._id,
        status: "successful",
        paymentId,
        verifiedAt: { $ne: null },
      }))
    ) {
      throw new BillCheckError(409, "Payment changed. Refresh.");
    }
  }
  if (status === "paid" && b.comboCoupon?.partner) {
    const verified = await Payment.findOne({
      _id: p._id,
      status: "successful",
      paymentId,
      partner: b.comboCoupon.partner,
    }).orFail();
    const commissionPaise = await assignCommission(
      verified,
      b.comboCoupon.serviceCode!,
    );
    await Payment.updateOne(
      { _id: p._id, status: "successful" },
      { $set: { commissionPaise } },
    );
  }
  const changed = await dispatch(p, {
    request: () =>
      Bill.findOneAndUpdate(
        {
          _id: id,
          driver,
          status: { $in: ["pending", "failed"] },
          ...(status === "failed"
            ? { "history.paymentId": { $ne: paymentId } }
            : {}),
        },
        {
          $set: { status },
          $push: {
            history: {
              paymentId,
              orderId,
              ...event(
                status,
                driver,
                status === "paid"
                  ? "Verified capture"
                  : "Gateway confirmed failure",
              ),
            },
          },
        },
        { returnDocument: "after" },
      ),
  });
  const latest = changed ?? (await Bill.findById(id).orFail());
  if (b.comboCoupon && latest.status === "paid")
    await releaseCoupon(String(id));
  if (latest.status === "paid" && latest.comboPending?.length) {
    const { activateCombo } = await import("../services/combo.js");
    await activateCombo(String(id), driver).catch(() =>
      console.warn("Combo activation pending", id),
    );
  }
  if (changed)
    await alertAdmin(
      "request." + status,
      String(id) + ":" + paymentId,
      status === "paid" ? "Payment request verified" : "Payment request failed",
      "Payments · Request " +
        id +
        " · ₹" +
        (latest.amountPaise / 100).toFixed(2),
      { service: latest.service },
    );
  await notify(latest);
  return latest.status;
}
