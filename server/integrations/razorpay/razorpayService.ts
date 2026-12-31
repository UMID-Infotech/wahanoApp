//
// Thin Razorpay wrapper (REST API + HMAC signature check). No extra npm package needed.
// Keys come from the server .env only — the secret never goes to the browser.
import { createHmac, timingSafeEqual } from "node:crypto";

import { env } from "../../config/env.js";

const API_URL = "https://api.razorpay.com/v1";

// A payment problem whose message is safe to show to the customer
export class PaymentError extends Error {}

export const isRazorpayConfigured = (): boolean =>
  Boolean(
    env.RAZORPAY_KEY_ID.startsWith(
      env.isProduction ? "rzp_live_" : "rzp_test_",
    ) && env.RAZORPAY_KEY_SECRET,
  );

export const toPaise = (rupees: number): number => Math.round(rupees * 100);

export interface RazorpayOrder {
  id: string;
  amount: number; // paise
  currency: string;
  receipt: string | null;
  status: string;
}

export interface RazorpayPayment {
  id: string;
  order_id: string | null;
  amount_refunded?: number;
  amount: number; // paise
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
}

const call = async <T>(
  path: string,
  method: "GET" | "POST",
  body?: Record<string, unknown>,
): Promise<T> => {
  if (!isRazorpayConfigured()) {
    throw new PaymentError(
      "Online payment is not available right now. Please try again later.",
    );
  }

  const authorization = Buffer.from(
    `${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`,
  ).toString("base64");

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal: AbortSignal.timeout(12000),
      headers: {
        Authorization: `Basic ${authorization}`,
        "Content-Type": "application/json",
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch (error) {
    console.error("Razorpay request failed:", error);
    throw new PaymentError(
      "Could not reach the payment gateway. Please try again.",
    );
  }

  const data = (await response.json().catch(() => null)) as
    | (T & { error?: { description?: string } })
    | null;

  if (!response.ok || !data) {
    console.error("Razorpay error:", response.status, data?.error?.description);
    throw new PaymentError(
      "The payment gateway could not process this request. Please try again.",
    );
  }

  return data;
};

export const createRazorpayOrder = (input: {
  amountInPaise: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrder> =>
  call<RazorpayOrder>("/orders", "POST", {
    amount: input.amountInPaise,
    currency: "INR",
    receipt: input.receipt,
    notes: input.notes ?? {},
  });

export async function orderAttempts(id: string) {
  const result = await call<{ items: RazorpayPayment[]; count: number }>(
    "/orders/" + encodeURIComponent(id) + "/payments",
    "GET",
  );
  if (!Array.isArray(result.items) || result.count !== result.items.length)
    throw new PaymentError("Incomplete payment list.");
  return result.items;
}
export const fetchRazorpayPayment = (
  paymentId: string,
): Promise<RazorpayPayment> =>
  call<RazorpayPayment>(`/payments/${encodeURIComponent(paymentId)}`, "GET");

// Payments that are only "authorized" must be captured, otherwise Razorpay refunds them
export const captureRazorpayPayment = (
  paymentId: string,
  amountInPaise: number,
): Promise<RazorpayPayment> =>
  call<RazorpayPayment>(
    `/payments/${encodeURIComponent(paymentId)}/capture`,
    "POST",
    {
      amount: amountInPaise,
      currency: "INR",
    },
  );

// signature = HMAC_SHA256(order_id + "|" + payment_id, key_secret)
export const isValidPaymentSignature = (
  orderId: string,
  paymentId: string,
  signature: string,
): boolean => {
  if (!env.RAZORPAY_KEY_SECRET) return false;

  const expected = createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(signature);

  return a.length === b.length && timingSafeEqual(a, b);
};
