import { usePaymentTerms } from "@/features/website/ServiceContent";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/shared/context/AuthContext";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  loadRazorpay,
  openRazorpayCheckout,
  PaymentCancelledError,
  PaymentFailedError,
  type RazorpaySuccess,
} from "@/core/payments/razorpay";
const base = "/api/driver/subscriptions";
const money = (n: number) =>
  (n / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });
type Plan = {
  _id: string;
  name: string;
  days: number;
  pricePaise: number;
  gstPercent: number;
  features: string[];
  benefits: string[];
};
type RecordRow = {
  _id: string;
  terms?: { name: string };
  plan?: { name: string };
  status: string;
  startsAt?: string;
  endsAt?: string;
  payment?: {
    amountPaise: number;
    orderId: string;
    status: string;
    paymentId?: string;
  };
};
type Summary = {
  price: number;
  reduction: number;
  walletPaise: number;
  tax: number;
  total: number;
  version: string;
  couponApplied: boolean;
  requestKey: string;
};
type Order =
  | { activated: true }
  | {
      activated?: false;
      keyId: string;
      orderId: string;
      amount: number;
      currency: string;
    };
const post = <T,>(path: string, body: unknown) =>
  apiRequest<T>(base + path, { method: "POST", body });
const requestKey = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 15) | 64;
  bytes[8] = (bytes[8]! & 63) | 128;
  const h = Array.from(bytes, (v) => v.toString(16).padStart(2, "0")).join("");
  return [
    h.slice(0, 8),
    h.slice(8, 12),
    h.slice(12, 16),
    h.slice(16, 20),
    h.slice(20),
  ].join("-");
};
const date = (s: string) =>
  new Date(s).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
export function Subscriptions({
  initialPlan = "",
}: { initialPlan?: string } = {}) {
  const { user } = useAuth();
  const terms = usePaymentTerms("en", "REVIEW_RATING");
  const { data, error, refetch } = useQuery({
    queryKey: ["my-review-plans", user?.id],
    queryFn: () => apiRequest<{ plans: Plan[]; items: RecordRow[] }>(base),
  });
  const [id, select] = useState(initialPlan),
    [coupon, edit] = useState(""),
    [summary, show] = useState<Summary>(),
    [busy, lock] = useState(false),
    [message, tell] = useState(""),
    [proof, remember] = useState<RazorpaySuccess>();
  const plan = data?.plans.find((p) => p._id === id);
  const renewal = data?.items.some(
    (r) => r.status === "active" || r.status === "scheduled",
  );
  function reset() {
    terms.reset();
    show(undefined);
    tell("");
  }
  async function run() {
    if (busy || !user || (!plan && !proof)) return;
    lock(true);
    tell("");
    let paid = proof;
    try {
      if (!paid && plan) {
        if (!summary) {
          const result = await post<Summary>("/preview", { plan: id, coupon });
          show({ ...result, requestKey: requestKey() });
          return;
        }
        if (!terms.value) return;
        const order = await post<Order>("/order", {
          termsAcceptance: terms.value,
          plan: id,
          coupon,
          version: summary.version,
          requestKey: summary.requestKey,
        });
        if (!order.activated) {
          try {
            if (!(await loadRazorpay()))
              throw new Error("Payment window unavailable.");
            paid = await openRazorpayCheckout({
              ...order,
              description: plan.name,
              prefill: {
                name: user.name,
                email: user.email,
                phone: user.phone ?? "",
              },
            });
            remember(paid);
          } catch (e) {
            await post("/dismiss", {
              orderId: order.orderId,
              paymentId:
                e instanceof PaymentFailedError ? e.paymentId : undefined,
            }).catch(() => undefined);
            show(undefined);
            throw e;
          }
        }
      }
      if (paid) {
        await post("/verify", paid);
        remember(undefined);
      }
      show(undefined);
      select("");
      edit("");
      tell(
        renewal
          ? "Renewal confirmed. Check your next validity dates below."
          : "Subscription confirmed.",
      );
    } catch (e) {
      tell(
        paid
          ? "Payment confirmation pending. Recheck this payment before paying again. Reference " +
              paid.razorpayPaymentId
          : e instanceof PaymentCancelledError
            ? "Checkout closed."
            : e instanceof PaymentFailedError
              ? "Payment not completed. Check your payment history."
              : e instanceof Error
                ? e.message
                : "Unable to complete checkout.",
      );
    } finally {
      lock(false);
      void refetch();
    }
  }
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Review & rating subscriptions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Renewals start after your current validity ends. All times are IST. A
          successful purchase enables a permanent public driver profile
          including your registered contact number.
        </p>
      </header>
      {error ? (
        <Button onClick={() => refetch()}>Retry loading plans</Button>
      ) : !data ? (
        <p>Loading…</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {data.plans.map((p) => (
              <button
                type="button"
                disabled={busy || !!proof}
                key={p._id}
                aria-pressed={p._id === id}
                className={
                  "rounded-xl border bg-card p-5 text-left " +
                  (p._id === id ? "border-brand-600 ring-1 ring-brand-600" : "")
                }
                onClick={() => {
                  reset();
                  select(p._id);
                }}
              >
                <span className="text-sm text-muted-foreground">
                  {p.days} days
                </span>
                <h2 className="mt-1 font-semibold">{p.name}</h2>
                <p className="my-2 text-lg font-bold">
                  {money(p.pricePaise)} + {p.gstPercent}% GST
                </p>
                {[...(p.features ?? []), ...(p.benefits ?? [])].map((s, i) => (
                  <p key={i} className="text-sm">
                    {s}
                  </p>
                ))}
              </button>
            ))}
          </div>
          {!data.plans.length && <p>No plans currently available.</p>}
          {(plan || proof) && (
            <section className="space-y-4 rounded-xl border bg-card p-5">
              {!proof && (
                <label className="block text-sm">
                  Coupon or referral code (optional)
                  <Input
                    value={coupon}
                    disabled={busy}
                    onChange={(e) => {
                      reset();
                      edit(e.target.value);
                    }}
                  />
                </label>
              )}
              {summary && (
                <>
                  <p className="text-sm">
                    {summary.couponApplied
                      ? "Coupon applied."
                      : coupon
                        ? "Driver discount retained. Coupon not used."
                        : "The higher eligible discount applies."}
                  </p>
                  <dl>
                    {(
                      [
                        ["Plan", summary.price],
                        ["Discount", -summary.reduction],
                        ["Wallet", -summary.walletPaise],
                        ["GST", summary.tax],
                        ["Total", summary.total],
                      ] as const
                    ).map(([k, v]) => (
                      <div
                        className="flex justify-between border-b py-2 last:font-bold"
                        key={k}
                      >
                        <dt>{k}</dt>
                        <dd>{money(v)}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}
              {summary && !proof && terms.field}
              <Button
                disabled={busy || (!!summary && !proof && !terms.value)}
                onClick={() => void run()}
              >
                {busy
                  ? "Please wait…"
                  : proof
                    ? "Recheck payment"
                    : !summary
                      ? "Review total"
                      : summary.total
                        ? "Pay " + money(summary.total)
                        : renewal
                          ? "Confirm free renewal"
                          : "Activate at ₹0"}
              </Button>
              {summary && !proof && (
                <Button disabled={busy} variant="outline" onClick={reset}>
                  Refresh quote
                </Button>
              )}
            </section>
          )}
          {message && (
            <p role="status" className="rounded-lg bg-muted p-3">
              {message}
            </p>
          )}
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Subscription history</h2>
            <Button variant="outline" onClick={() => refetch()}>
              Refresh
            </Button>
          </div>
          {!data.items.length && <p>No subscriptions yet.</p>}
          {data.items.map((i) => (
            <article
              key={i._id}
              className="space-y-1 break-words rounded-xl border bg-card p-4 text-sm"
            >
              <h3 className="font-semibold">
                {i.terms?.name ?? i.plan?.name} · {i.status}
              </h3>
              {i.startsAt && i.endsAt && (
                <p>
                  {date(i.startsAt)} – {date(i.endsAt)}
                </p>
              )}
              {i.payment && (
                <p>
                  {money(i.payment.amountPaise)} · {i.payment.status} ·{" "}
                  {i.payment.orderId} {i.payment.paymentId}
                </p>
              )}
            </article>
          ))}
        </>
      )}
    </div>
  );
}
