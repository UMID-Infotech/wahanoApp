import type { Request, Response } from "express";
import type { Types } from "mongoose";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "../../config/env.js";
import {
  isRazorpayConfigured,
  orderAttempts,
  toPaise,
} from "../../integrations/razorpay/razorpayService.js";
import { Payment, Request as Bill } from "./models.js";
import { Checkout, release } from "./wallet.js";
import { matchesPayment } from "./paymentController.js";
import { Subscription } from "../reviews/models.js";

const orderPattern = /^order_[a-zA-Z0-9]{1,80}$/;
const enabled = isRazorpayConfigured;
const messages = {
  confirmed: "Payment confirmed. Check My Purchase for service activation.",
  open: "No payment attempt is visible yet. If debited, wait and check again. Otherwise use the same order.",
  pending:
    "Verification pending. If debited, do not pay again. Check Payment History later.",
  failed: "The gateway confirmed a failed payment attempt.",
  review:
    "Payment needs review. Do not pay again. Contact support with the order ID.",
  unavailable:
    "Unable to verify right now. Do not pay again. Check Payment History later.",
  missing: "Order unavailable.",
};
type Outcome = keyof typeof messages;
const retryAt = (created: Date) => {
  const now = Date.now();
  const seconds = [30, 60, 180, 300, 900].find(
    (n) => +created + n * 1000 > now + 1000,
  );
  return new Date(seconds ? +created + seconds * 1000 : now + 3600000);
};

// Only the stored owner and order determine the settlement target. No client
// or webhook payload can supply an amount, payment outcome or driver identity.
async function reconcile(
  orderId: string,
  driver?: Types.ObjectId,
): Promise<Outcome> {
  const scope = { orderId, ...(driver ? { driver } : {}) };
  const p = await Payment.findOne({ ...scope, gateway: "razorpay" });
  const ticket =
    !p || p.application
      ? await Checkout.findOne(scope).select("+recoveryDriver")
      : null;
  if (!p && !ticket) return "missing";
  if (p?.application && (!ticket || ticket.state === "complete"))
    return p.status === "successful" && p.verifiedAt ? "confirmed" : "review";
  const origin = ticket ?? p!;
  const amount = ticket ? toPaise(ticket.total) : p!.amountPaise;
  if (!Number.isSafeInteger(amount) || amount <= 0) return "review";
  if (
    !ticket &&
    (!p || (!p.request && !p.subscription) || (p.request && p.subscription))
  )
    return "review";
  const store = ticket ? Checkout.collection : Payment.collection;
  const now = new Date(),
    until = new Date(+now + 180000);
  const lock = await store.updateOne(
    {
      _id: origin._id,
      orderId,
      $and: [
        { $or: [{ recoveryUntil: null }, { recoveryUntil: { $lt: now } }] },
        {
          $or: [
            { checkedAt: null },
            { checkedAt: { $lt: new Date(+now - 5000) } },
          ],
        },
      ],
    },
    { $set: { recoveryUntil: until, checkedAt: now, recoveryAt: until } },
  );
  if (!lock.modifiedCount) return "pending";
  let next: Date | null = retryAt(origin.createdAt);
  try {
    const attempts = await orderAttempts(orderId);
    if (!attempts.length) return p?.status === "successful" ? "review" : "open";
    if (
      attempts.some(
        (a) =>
          !/^pay_[a-zA-Z0-9]+$/.test(a.id) ||
          !matchesPayment(a, a.id, orderId, amount) ||
          a.amount_refunded ||
          a.status === "refunded",
      )
    )
      return "review";
    const winners = attempts.filter(
      (a) => a.status === "captured" || a.status === "authorized",
    );
    if (winners.length > 1) return "review";
    const winner = winners[0];
    if (
      !ticket &&
      p?.subscription &&
      (String(p.subscription) !== String(p._id) ||
        !(await Subscription.exists({
          _id: p.subscription,
          driver: p.driver,
          "checkout.service": p.service,
        })))
    )
      return "review";
    if (!winner) {
      if (
        !attempts.every((a) => a.status === "failed") ||
        p?.status === "successful" ||
        +now - +origin.createdAt < 60000
      )
        return "pending";
      const failed = attempts[attempts.length - 1]!;
      if (ticket) {
        if (ticket.outcome === "failed" && ticket.failedPaymentId === failed.id)
          return "failed";
        if (ticket.state === "processing" || ticket.state === "complete")
          return "review";
        await release(ticket._id);
        await Checkout.updateOne(
          { _id: ticket._id, state: "cancelled" },
          {
            $set: {
              outcome: "failed",
              outcomeAt: now,
              failedPaymentId: failed.id,
            },
          },
        );
      } else if (p?.subscription) {
        const { cancel } = await import("../reviews/subscriptions.js");
        await cancel(p.subscription, "failed");
        if (!(await Payment.exists({ _id: p._id, status: "failed" })))
          return "pending";
      } else if (p?.request) {
        const { settleBill } = await import("./requests.js");
        if (
          (await settleBill(
            p.driver,
            String(p.request),
            orderId,
            failed.id,
            true,
          )) !== "failed"
        )
          return "pending";
      }
      return "failed";
    }
    if (p?.paymentId && p.paymentId !== winner.id) return "review";
    if (
      winner.status === "authorized" &&
      (p?.status === "successful" ||
        (p?.subscription && p.status !== "pending"))
    )
      return "review";
    if (ticket) {
      if (!ticket.recoveryDriver && !p?.application) return "review";
      if (
        winner.status === "authorized" &&
        (ticket.state !== "open" || !ticket.expires || ticket.expires <= now)
      )
        return "review";
      const { settleSafar } =
        await import("../safar-suraksha/safarSurakshaApplicationController.js");
      await settleSafar(orderId, winner.id);
    } else if (p?.subscription) {
      const { settleReview } = await import("../reviews/subscriptions.js");
      await settleReview(p.driver, orderId, winner.id);
    } else if (p?.request) {
      const { settleBill } = await import("./requests.js");
      if (
        (await settleBill(p.driver, String(p.request), orderId, winner.id)) !==
        "paid"
      )
        return "pending";
      if (
        await Bill.exists({
          _id: p.request,
          "comboPending.0": { $exists: true },
        })
      )
        return "confirmed";
    }
    next = null;
    return "confirmed";
  } finally {
    // Limit background polling for abandoned orders. Manual checks and signed
    // events can still recover late captures after this window.
    if (+now - +origin.createdAt > 7 * 86400000) {
      next = null;
      if (ticket)
        await Checkout.collection.updateOne(
          { _id: ticket._id, recoveryUntil: until },
          { $unset: { recoveryDriver: 1 } },
        );
    }
    await store.updateOne(
      { _id: origin._id, recoveryUntil: until },
      next
        ? { $unset: { recoveryUntil: 1 }, $set: { recoveryAt: next } }
        : { $unset: { recoveryUntil: 1, recoveryAt: 1 } },
    );
  }
}

export async function checkOrder(
  req: Request,
  res: Response,
  driver?: Types.ObjectId,
) {
  const id = req.params.orderId;
  res.set("Cache-Control", "no-store");
  if (typeof id !== "string" || !orderPattern.test(id)) {
    res.status(400).json({ message: messages.missing });
    return;
  }
  if (!enabled()) {
    res.status(503).json({ message: messages.unavailable });
    return;
  }
  try {
    const status = await reconcile(id, driver);
    res
      .status(status === "missing" ? 404 : 200)
      .json({ status, message: messages[status] });
  } catch {
    res.status(503).json({ message: messages.unavailable });
  }
}

// Persist the wake-up before acknowledging delivery. Replayed or out-of-order
// events can only request a fresh gateway read, never force a transition.
export async function webhook(req: Request, res: Response) {
  const secret = env.RAZORPAY_WEBHOOK_SECRET;
  if (!enabled() || !secret) {
    res.sendStatus(503);
    return;
  }
  const signature = req.get("x-razorpay-signature") ?? "";
  if (
    !Buffer.isBuffer(req.body) ||
    !/^[a-f0-9]{64}$/i.test(signature) ||
    !timingSafeEqual(
      createHmac("sha256", secret).update(req.body).digest(),
      Buffer.from(signature, "hex"),
    )
  ) {
    res.sendStatus(401);
    return;
  }
  let event;
  try {
    event = JSON.parse(req.body.toString("utf8"));
  } catch {
    res.sendStatus(400);
    return;
  }
  if (
    ![
      "payment.captured",
      "payment.authorized",
      "payment.failed",
      "order.paid",
    ].includes(event?.event)
  ) {
    res.sendStatus(204);
    return;
  }
  const orderId =
    event.payload?.payment?.entity?.order_id ??
    event.payload?.order?.entity?.id;
  if (typeof orderId !== "string" || !orderPattern.test(orderId)) {
    res.sendStatus(400);
    return;
  }
  const update = { $min: { recoveryAt: new Date() } };
  await Promise.all([
    Payment.collection.updateOne(
      { orderId, gateway: "razorpay", application: null },
      update,
    ),
    Checkout.collection.updateOne(
      { orderId, state: { $ne: "complete" } },
      update,
    ),
  ]);
  res.sendStatus(204);
}
let running = false;
export async function sweep() {
  if (running || !enabled()) return;
  running = true;
  try {
    for (const store of [Payment.collection, Checkout.collection]) {
      const rows = await store
        .find(
          { recoveryAt: { $lte: new Date() }, orderId: { $type: "string" } },
          { projection: { orderId: 1 } },
        )
        .sort({ recoveryAt: 1 })
        .limit(20)
        .toArray();
      for (const row of rows)
        if (orderPattern.test(row.orderId)) {
          try {
            await reconcile(row.orderId);
          } catch {
            console.warn("Payment reconciliation deferred", row._id);
          }
        }
    }
  } finally {
    running = false;
  }
}
export function startRecovery() {
  if (!enabled()) return;
  const tick = () =>
    void sweep().catch(() =>
      console.warn("Payment recovery worker unavailable"),
    );
  tick();
  setInterval(tick, 15000).unref();
}
