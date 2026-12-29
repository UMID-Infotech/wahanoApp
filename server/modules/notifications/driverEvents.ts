import { createHash } from "node:crypto";
import mongoose, { type Types } from "mongoose";
import { Notification, Complaint } from "../operations/models.js";
import { Payment, Wallet, Ledger } from "../finance/models.js";
import { Checkout } from "../finance/wallet.js";
import { Review, Trial, Subscription } from "../reviews/models.js";
import { DriverBadge } from "../drivers/badgeModel.js";
import Application from "../safar-suraksha/SafarSurakshaApplication.js";
import { RENEWAL_WINDOW_DAYS } from "../safar-suraksha/planExpiry.js";
import { deliverPush } from "./driverPush.js";

// Project committed business records into the inbox. Replaying a window never
// changes the original notification timestamp or a driver's read state.
async function publish(
  user: Types.ObjectId,
  event: string,
  key: string,
  body: string,
  complaint?: Types.ObjectId,
) {
  const _id = createHash("sha256")
    .update(["driver", user, event, key].join(":"))
    .digest("hex")
    .slice(0, 24);
  await Notification.updateOne(
    { _id },
    {
      $setOnInsert: {
        user,
        event,
        body,
        complaint,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    },
    { upsert: true, timestamps: false },
  );
}
export async function projectEvents(
  from: Date,
  now: Date,
  scanExpiring = true,
) {
  const window = { $gte: from, $lte: now };
  for await (const c of Complaint.find({ createdAt: window })
    .select("driver")
    .cursor())
    await publish(
      c.driver,
      "complaint_created",
      c.id,
      "Complaint CMP-" + c.id + " was registered.",
      c._id,
    );
  for await (const p of Payment.find({
    request: null,
    updatedAt: window,
    status: { $in: ["successful", "failed"] },
  })
    .select("driver status amountPaise verifiedAt orderId")
    .cursor()) {
    if (p.status === "successful" && !p.verifiedAt) continue;
    await publish(
      p.driver,
      "payment_" + p.status,
      p.orderId,
      "Payment " + p.status + " · ₹" + (p.amountPaise / 100).toFixed(2),
    );
  }
  for await (const t of Checkout.find({
    outcomeAt: window,
    outcome: "failed",
    state: { $ne: "complete" },
  })
    .select("driver orderId")
    .cursor()) {
    if (
      t.driver &&
      t.orderId &&
      !(await Payment.exists({
        orderId: t.orderId,
        status: { $in: ["successful", "failed"] },
      }))
    )
      await publish(
        t.driver,
        "payment_failed",
        t.orderId,
        "Payment attempt failed. Check payment history.",
      );
  }
  for await (const r of Review.find({
    status: "verified",
    flagged: { $ne: true },
    visibleAt: window,
  })
    .select("driver")
    .cursor())
    await publish(
      r.driver,
      "review_published",
      r.id,
      "A new review is now visible on your profile.",
    );
  for await (const t of Trial.find({
    updatedAt: window,
    $expr: { $gte: ["$used", "$allocated"] },
  })
    .select("driver")
    .cursor()) {
    if (
      !(await Trial.exists({
        driver: t.driver,
        $expr: { $lt: ["$used", "$allocated"] },
      }))
    )
      await publish(
        t.driver,
        "trial_exhausted",
        t.id,
        "You have used all your trial rides.",
      );
  }
  for await (const b of DriverBadge.find({ updatedAt: window })
    .select("driver state revision")
    .cursor())
    await publish(
      b.driver,
      "verification_update",
      b.id + "-" + b.revision,
      "Driver verification · " + b.state,
    );
  for await (const l of Ledger.find({ createdAt: window }).cursor()) {
    const w = await Wallet.findById(l.wallet).select("driver");
    if (w)
      await publish(
        w.driver,
        l.kind === "credit" ? "wallet_credit" : "wallet_debit",
        l.id,
        l.coins +
          " wallet coins " +
          (l.kind === "credit" ? "credited." : "used."),
      );
  }
  const days = RENEWAL_WINDOW_DAYS * 86400000;
  const endWindow = {
    $gt: scanExpiring ? now : new Date(+from + days),
    $lte: new Date(+now + days),
  };
  async function plan(
    driver: Types.ObjectId,
    key: string,
    name: string,
    start?: Date | null,
    end?: Date | null,
    renewed = false,
  ) {
    if (start && start >= from && start <= now)
      await publish(
        driver,
        renewed ? "subscription_renewed" : "service_activated",
        key + start.toISOString(),
        name + (renewed ? " renewed." : " activated."),
      );
    if (end && end > now && +end <= +now + days) {
      const date = end.toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
      });
      await publish(
        driver,
        "expiry_reminder",
        key + end.toISOString(),
        name + " expires on " + date + ".",
      );
    }
  }
  for await (const s of Subscription.find({
    status: "active",
    startsAt: { $lte: now },
    $or: [{ startsAt: window }, { endsAt: endWindow }],
  })
    .select("driver startsAt endsAt previous")
    .cursor())
    await plan(
      s.driver,
      s.id,
      "Review & Rating",
      s.startsAt,
      s.endsAt,
      !!s.previous,
    );
  for await (const a of Application.find({
    status: "confirmed",
    user: { $ne: null },
    "lawyered.hasSubscription": { $ne: false },
    $or: [{ activatedAt: window }, { expiresAt: endWindow }],
  })
    .select("user activatedAt expiresAt lawyered.hasSubscription")
    .cursor())
    if (
      a.user &&
      (a.activatedAt ? a.activatedAt <= now : a.lawyered?.hasSubscription)
    )
      await plan(a.user, a.id, "Safar Suraksha", a.activatedAt, a.expiresAt);
}

export async function syncDriverEvents(now = new Date()) {
  const jobs = mongoose.connection.collection<{ _id: string; through: Date }>(
    "wahanoJobLocks",
  );
  const key = { _id: "driver-inbox-watermark" };
  const last = await jobs.findOne(key);
  const from = new Date(+(last?.through ?? now) - 60000);
  await projectEvents(from, now, !last);
  await jobs.updateOne(key, { $max: { through: now } }, { upsert: true });
  await deliverPush(new Date());
}
export function startDriverEvents() {
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      await syncDriverEvents();
    } catch {
      console.error("[notifications] Driver inbox sync failed. Retrying.");
    } finally {
      running = false;
    }
  };
  void tick();
  setInterval(() => void tick(), 60000).unref();
}
