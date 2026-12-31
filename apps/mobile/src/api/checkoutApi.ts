import type { TermsAcceptance } from "./legal";
import { apiRequest } from "./apiClient";

export type DriverDetails = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  businessName: string;
  businessType: "individual";
};
export type PurchaseInput =
  | { kind: "safar"; planId: string; driver: DriverDetails; coupon: string }
  | { kind: "review"; planId: string; coupon: string };
export type PriceQuote = {
  version: string;
  requestKey: string;
  subtotal: number;
  discount: number;
  wallet: number;
  gst: number;
  total: number;
  couponApplied?: boolean;
  referralRecorded?: boolean;
};
export type GatewayOrder = {
  keyId: string;
  orderId: string;
  amount: number;
  currency: "INR";
};
export type PaymentProof = {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
};
export type Receipt = { reference?: string; providerPending?: boolean };
export type PaymentAttempt = {
  input: PurchaseInput;
  quote: PriceQuote;
  order: GatewayOrder;
  checkout?: string;
  reportToken?: string;
};
const safar = "/api/safar-suraksha/applications";
const review = "/api/driver/subscriptions";
const post = <T>(path: string, body: unknown, timeoutMs = 20000) =>
  apiRequest<T>(path, { method: "POST", body, timeoutMs });
const payload = (input: Extract<PurchaseInput, { kind: "safar" }>) => ({
  channel: "mobile",
  useWallet: true,
  driver: input.driver,
  planId: input.planId,
  couponCode: input.coupon || undefined,
});
export async function saveCheckoutContact(driver: DriverDetails) {
  await post("/api/driver/profile/checkout-contact", {
    name: driver.firstName + " " + driver.lastName,
    email: driver.email,
  });
}
export async function previewPurchase(
  input: PurchaseInput,
): Promise<PriceQuote> {
  if (input.kind === "safar") {
    const q = await post<{
      version: string;
      requestKey: string;
      subtotal: number;
      couponDiscount: number;
      discount: number;
      gst: number;
      total: number;
    }>(safar + "/wallet-quote", payload(input));
    return {
      version: q.version,
      requestKey: q.requestKey,
      subtotal: Math.round(q.subtotal * 100),
      discount: Math.round(q.couponDiscount * 100),
      wallet: q.discount,
      gst: Math.round(q.gst * 100),
      total: Math.round(q.total * 100),
      couponApplied: q.couponDiscount > 0,
    };
  }
  const q = await post<{
    version: string;
    requestKey: string;
    price: number;
    reduction: number;
    walletPaise: number;
    tax: number;
    total: number;
    couponApplied: boolean;
    referralRecorded?: boolean;
  }>(review + "/preview", { plan: input.planId, coupon: input.coupon });
  return {
    version: q.version,
    requestKey: q.requestKey,
    subtotal: q.price,
    discount: q.reduction,
    wallet: q.walletPaise,
    gst: q.tax,
    total: q.total,
    couponApplied: q.couponApplied,
    referralRecorded: q.referralRecorded,
  };
}
function validOrder(
  order: GatewayOrder | undefined,
  quote: PriceQuote,
): order is GatewayOrder {
  return (
    !!order &&
    /^order_[a-zA-Z0-9]+$/.test(order.orderId) &&
    typeof order.keyId === "string" &&
    /^rzp_(test|live)_[a-zA-Z0-9]+$/.test(order.keyId) &&
    order.currency === "INR" &&
    Number.isSafeInteger(order.amount) &&
    order.amount > 0 &&
    order.amount === quote.total
  );
}
export function validQuote(quote: PriceQuote) {
  return (
    typeof quote.version === "string" &&
    !!quote.version &&
    /^[a-f0-9-]{36}$/i.test(quote.requestKey) &&
    [
      quote.subtotal,
      quote.discount,
      quote.wallet,
      quote.gst,
      quote.total,
    ].every((n) => Number.isSafeInteger(n) && n >= 0) &&
    quote.subtotal - quote.discount - quote.wallet + quote.gst === quote.total
  );
}
export async function beginPurchase(
  input: PurchaseInput,
  quote: PriceQuote,
  termsAcceptance: TermsAcceptance,
): Promise<{ receipt: Receipt } | { attempt: PaymentAttempt }> {
  if (!validQuote(quote)) throw new Error("Refresh the payment summary.");
  if (input.kind === "safar") {
    const body = {
      ...payload(input),
      termsAcceptance,
      walletVersion: quote.version,
    };
    const result = await post<{
      paymentRequired: boolean;
      payment?: GatewayOrder;
      checkout?: string;
      reportToken?: string;
    }>(safar + "/payment-order", body);
    if (result.paymentRequired === false && quote.total === 0) {
      const saved = await post<{
        success: boolean;
        application?: { applicationNumber: string };
      }>(safar, {
        ...body,
        checkout: result.checkout,
        freeKey: quote.requestKey,
      });
      if (!saved.success || !saved.application?.applicationNumber)
        throw new Error("Purchase confirmation pending.");
      return {
        receipt: {
          reference: saved.application.applicationNumber,
          providerPending: true,
        },
      };
    }
    if (!validOrder(result.payment, quote))
      throw new Error(
        "Payment order could not be confirmed. Do not retry until checked.",
      );
    return {
      attempt: {
        input,
        quote,
        order: result.payment,
        checkout: result.checkout,
        reportToken: result.reportToken,
      },
    };
  }
  const order = await post<GatewayOrder & { activated?: boolean }>(
    review + "/order",
    {
      plan: input.planId,
      coupon: input.coupon,
      version: quote.version,
      termsAcceptance,
      requestKey: quote.requestKey,
    },
  );
  if (order.activated === true && quote.total === 0) return { receipt: {} };
  if (!validOrder(order, quote))
    throw new Error(
      "Payment order could not be confirmed. Do not retry until checked.",
    );
  return { attempt: { input, quote, order } };
}
export async function verifyPurchase(
  attempt: PaymentAttempt,
  proof: PaymentProof,
): Promise<Receipt> {
  if (proof.razorpayOrderId !== attempt.order.orderId)
    throw new Error("Payment reference mismatch.");
  if (attempt.input.kind === "safar") {
    const saved = await post<{
      success: boolean;
      application?: { applicationNumber: string };
    }>(
      safar + "/verify-payment",
      { ...payload(attempt.input), ...proof },
      45000,
    );
    if (!saved.success || !saved.application?.applicationNumber)
      throw new Error("Purchase confirmation pending.");
    return {
      reference: saved.application.applicationNumber,
      providerPending: true,
    };
  }
  const result = await post<{ activated?: boolean }>(
    review + "/verify",
    proof,
    45000,
  );
  if (!result.activated) throw new Error("Subscription confirmation pending.");
  return {};
}
export async function dismissPurchase(
  attempt: PaymentAttempt,
  paymentId?: string,
): Promise<boolean> {
  if (attempt.input.kind === "review") {
    const result = await post<{ success: boolean; released?: boolean }>(
      review + "/dismiss",
      { orderId: attempt.order.orderId, paymentId },
    );
    return result.released === true;
  }
  const result = attempt.reportToken
    ? await post<{ success: boolean; failedConfirmed?: boolean }>(
        safar + "/payment-attempt",
        {
          orderId: attempt.order.orderId,
          reportToken: attempt.reportToken,
          dismissed: !paymentId,
          paymentId,
        },
      )
    : undefined;
  if (!paymentId && attempt.checkout)
    await post(safar + "/cancel-wallet", { checkout: attempt.checkout });
  return paymentId ? result?.failedConfirmed === true : true;
}
