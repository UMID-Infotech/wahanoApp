import type { RequestHandler } from "express";
import { Payment, Request } from "../finance/models.js";
import { Checkout } from "../finance/wallet.js";
import { Plan, Subscription } from "../reviews/models.js";
import Application from "../safar-suraksha/SafarSurakshaApplication.js";
import SafarPlan from "../safar-suraksha/SafarSurakshaPlan.js";
import Service from "../services/Service.js";
import { publicOffers, publicReviewRates } from "../services/publicOffers.js";
import { describe } from "./driverController.js";

type HistoryItem = {
  id: string;
  service: string;
  plan: string;
  status: string;
  at: Date;
  amountPaise: number | null;
  orderId?: string | null;
  paymentId?: string | null;
  confirmedAt?: Date | null;
};
type PurchaseItem = HistoryItem & {
  paymentStatus: string;
  startsAt?: Date | null;
  endsAt?: Date | null;
  providerStatus?: string;
  reference?: string;
  renewal?: { slug: string; plan: string };
};

// Read existing records only. No catalogue or wallet writes, no provider calls.
export const purchaseHistory: RequestHandler = async (req, res) => {
  res.set("Cache-Control", "private, no-store");
  const user = req.user!;
  const driver = user._id;
  const now = new Date();
  // Only use the authenticated phone for unlinked legacy purchases; never
  // expose an application already linked to a different account.
  const [
    apps,
    subs,
    payments,
    tickets,
    services,
    safarPlans,
    reviewPlans,
    requests,
  ] = await Promise.all([
    Application.find({
      $or: [
        { user: driver },
        ...(user.phone ? [{ user: null, "driver.phone": user.phone }] : []),
      ],
    }),
    Subscription.find({ driver }).lean(),
    Payment.find({ driver }).lean(),
    Checkout.find({
      driver,
      $or: [{ orderId: { $type: "string" } }, { outcome: "order_error" }],
    }).lean(),
    Service.find().lean(),
    SafarPlan.find().lean(),
    Plan.find().lean(),
    Request.find({ driver })
      .select("purpose service comboPending +combo")
      .lean(),
  ]);
  const serviceById = new Map(services.map((s) => [String(s._id), s]));
  const safar = services.find((s) => s.code === "SAFAR_SURAKSHA");
  const review = services.find((s) => s.code === "REVIEW_RATING");
  const safarName = safar?.name ?? "Wahano Safar Suraksha";
  const reviewName = review?.name ?? "Wahano Review & Rating";
  const eligibleSafar = safar?.purchaseEnabled
    ? publicOffers(safar, safarPlans, "mobile")
    : [];
  const eligibleReview = review?.purchaseEnabled
    ? publicReviewRates(review, reviewPlans, "mobile")
    : [];
  const renewal = (kind: "safar" | "review", id: string) => {
    if (
      kind === "safar" &&
      safar &&
      eligibleSafar.some(
        (p) =>
          p.slug === id &&
          !p.price.isPlaceholder &&
          Number.isFinite(p.price.totalAmount) &&
          p.price.totalAmount >= 0 &&
          Number.isSafeInteger(p.validityDays) &&
          p.validityDays! > 0,
      )
    )
      return { slug: safar.slug, plan: id };
    if (kind === "review" && review && eligibleReview.some((p) => p.id === id))
      return { slug: review.slug, plan: id };
    return undefined;
  };
  const byApp = new Map(
    payments
      .filter((p) => p.application)
      .map((p) => [String(p.application), p]),
  );
  const bySub = new Map(
    payments
      .filter((p) => p.subscription)
      .map((p) => [String(p.subscription), p]),
  );
  const consumedOrders = new Set(payments.map((p) => p.orderId));
  const byOrder = new Map(payments.map((p) => [p.orderId, p]));
  const purchases: PurchaseItem[] = [];
  const planKeys = new Map<string, string>();
  const history: HistoryItem[] = [];
  const receipt = (
    p: (typeof payments)[number],
    service: string,
    plan: string,
  ): HistoryItem => ({
    id: String(p._id),
    service,
    plan,
    status: p.status,
    at: p.createdAt,
    amountPaise: p.amountPaise,
    orderId: p.orderId,
    paymentId: p.paymentId,
    confirmedAt: p.verifiedAt ?? (p.status === "free" ? p.createdAt : null),
  });
  const paymentLabels = new Map<string, { service: string; plan: string }>();
  for (const a of apps) {
    const p =
      byApp.get(String(a._id)) ??
      (a.payment?.orderId ? byOrder.get(a.payment.orderId) : undefined);
    const d = describe(a, now);
    const legacyStatus = a.payment
      ? "successful"
      : a.status === "confirmed" && a.totalAmount === 0
        ? "free"
        : a.status === "confirmed"
          ? "unknown"
          : a.status;
    const row: HistoryItem = p
      ? receipt(p, safarName, a.plan.name)
      : {
          id: "application:" + a._id,
          service: safarName,
          plan: a.plan.name,
          status: legacyStatus,
          at: a.createdAt,
          amountPaise: Math.round((a.payment?.amount ?? a.totalAmount) * 100),
          orderId: a.payment?.orderId,
          paymentId: a.payment?.paymentId,
          confirmedAt: a.payment?.paidAt ?? null,
        };
    if (row.orderId) consumedOrders.add(row.orderId);
    if (p) paymentLabels.set(String(p._id), row);
    else if (!a.freeKey?.startsWith("combo:")) history.push(row);
    const status = a.status === "confirmed" ? d.activationStatus : a.status;
    planKeys.set(String(a._id), "safar:" + a.plan.slug);
    purchases.push({
      ...row,
      id: String(a._id),
      status,
      paymentStatus: a.freeKey?.startsWith("combo:")
        ? "successful"
        : row.status,
      reference: a.applicationNumber,
      providerStatus: a.lawyered.status,
      startsAt: a.activatedAt ?? (d.isActive ? d.startDate : null),
      endsAt:
        a.expiresAt ??
        (d.isActive || status === "expired" ? d.expiryDate : null),
      renewal:
        status === "expired" || d.isExpiringSoon
          ? renewal("safar", a.plan.slug)
          : undefined,
    });
  }
  for (const s of subs) {
    const p = bySub.get(String(s._id));
    const name =
      s.terms?.name ??
      reviewPlans.find((x) => String(x._id) === String(s.plan))?.name ??
      "Review subscription";
    const service =
      (p && serviceById.get(String(p.service))?.name) ?? reviewName;
    const row: HistoryItem = p
      ? receipt(p, service, name)
      : {
          id: "subscription:" + s._id,
          service,
          plan: name,
          status: s.status,
          at:
            (s as typeof s & { createdAt?: Date }).createdAt ??
            s.startsAt ??
            s._id.getTimestamp(),
          amountPaise: null,
        };
    if (p) paymentLabels.set(String(p._id), row);
    const status =
      s.status === "active"
        ? s.endsAt && s.endsAt <= now
          ? "expired"
          : s.startsAt && s.startsAt > now
            ? "scheduled"
            : "active"
        : s.status;
    planKeys.set(String(s._id), "review:" + s.plan);
    purchases.push({
      ...row,
      id: String(s._id),
      status,
      paymentStatus: s.requestKey?.startsWith("combo:")
        ? "successful"
        : (p?.status ?? "unknown"),
      startsAt: s.startsAt,
      endsAt: s.endsAt,
      renewal:
        status === "expired" ||
        (status === "active" && s.endsAt && +s.endsAt - +now <= 30 * 86400000)
          ? renewal("review", String(s.plan))
          : undefined,
    });
  }
  const paidCombos = new Map(
    payments
      .filter((p) => p.request && p.status === "successful" && p.verifiedAt)
      .map((p) => [String(p.request), p]),
  );
  for (const b of requests) {
    const payment = paidCombos.get(String(b._id));
    if (!payment?.verifiedAt || !Array.isArray(b.combo)) continue;
    for (const item of b.combo) {
      if (item.workflow || b.comboPending?.includes(item.serviceId)) continue;
      const endsAt = new Date(+payment.verifiedAt + item.days * 86400000);
      purchases.push({
        id: b._id + ":" + item.serviceId,
        service: item.name,
        plan: b.purpose,
        status: endsAt > now ? "active" : "expired",
        paymentStatus: "successful",
        at: payment.verifiedAt,
        startsAt: payment.verifiedAt,
        endsAt,
        amountPaise: null,
      });
    }
  }
  const requestNames = new Map(requests.map((r) => [String(r._id), r.purpose]));
  for (const p of payments) {
    const labels = paymentLabels.get(String(p._id));
    history.push(
      receipt(
        p,
        labels?.service ??
          serviceById.get(String(p.service))?.name ??
          "Service",
        labels?.plan ??
          requestNames.get(String(p.request)) ??
          "Service payment",
      ),
    );
  }
  const linkedTickets = new Set(apps.map((a) => String(a.walletCheckout)));
  for (const t of tickets) {
    if (
      linkedTickets.has(String(t._id)) ||
      (t.orderId && consumedOrders.has(t.orderId))
    )
      continue;
    const status =
      t.outcome === "failed" || t.outcome === "order_error"
        ? "failed"
        : t.outcome === "dismissed"
          ? "dismissed"
          : "pending";
    const row: HistoryItem = {
      id: "checkout:" + t._id,
      service: safarName,
      plan: t.plan?.name?.en ?? "Safar Suraksha",
      status,
      at: t.createdAt,
      amountPaise: Math.round(t.total * 100),
      orderId: t.orderId,
      paymentId: t.failedPaymentId,
    };
    history.push(row);
    purchases.push({
      ...row,
      paymentStatus: status === "dismissed" ? "pending" : status,
    });
  }
  // A later renewal supersedes older renewal prompts for the same plan.
  for (const item of purchases) {
    if (!item.renewal) continue;
    if (
      purchases.some(
        (other) =>
          other !== item &&
          planKeys.get(other.id) === planKeys.get(item.id) &&
          (other.status === "active" || other.status === "scheduled") &&
          other.endsAt &&
          item.endsAt &&
          other.endsAt > item.endsAt,
      )
    )
      delete item.renewal;
  }
  const newest = (a: HistoryItem, b: HistoryItem) => +b.at - +a.at;
  res.json({
    purchases: purchases.sort(newest),
    payments: history.sort(newest),
  });
};
