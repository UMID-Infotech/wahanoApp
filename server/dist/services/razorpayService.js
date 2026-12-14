// wahano-insurance/server/services/razorpayService.ts
//
// Thin Razorpay wrapper (REST API + HMAC signature check). No extra npm package needed.
// Keys come from the server .env only — the secret never goes to the browser.
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "../config/env.js";
const API_URL = "https://api.razorpay.com/v1";
// A payment problem whose message is safe to show to the customer
export class PaymentError extends Error {
}
export const isRazorpayConfigured = () => Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
export const toPaise = (rupees) => Math.round(rupees * 100);
const call = async (path, method, body) => {
    if (!isRazorpayConfigured()) {
        throw new PaymentError("Online payment is not available right now. Please try again later.");
    }
    const authorization = Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString("base64");
    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            method,
            headers: {
                Authorization: `Basic ${authorization}`,
                "Content-Type": "application/json",
            },
            ...(body ? { body: JSON.stringify(body) } : {}),
        });
    }
    catch (error) {
        console.error("Razorpay request failed:", error);
        throw new PaymentError("Could not reach the payment gateway. Please try again.");
    }
    const data = (await response.json().catch(() => null));
    if (!response.ok || !data) {
        console.error("Razorpay error:", response.status, data?.error?.description);
        throw new PaymentError("The payment gateway could not process this request. Please try again.");
    }
    return data;
};
export const createRazorpayOrder = (input) => call("/orders", "POST", {
    amount: input.amountInPaise,
    currency: "INR",
    receipt: input.receipt,
    notes: input.notes ?? {},
});
export const fetchRazorpayPayment = (paymentId) => call(`/payments/${encodeURIComponent(paymentId)}`, "GET");
// Payments that are only "authorized" must be captured, otherwise Razorpay refunds them
export const captureRazorpayPayment = (paymentId, amountInPaise) => call(`/payments/${encodeURIComponent(paymentId)}/capture`, "POST", {
    amount: amountInPaise,
    currency: "INR",
});
// signature = HMAC_SHA256(order_id + "|" + payment_id, key_secret)
export const isValidPaymentSignature = (orderId, paymentId, signature) => {
    if (!env.RAZORPAY_KEY_SECRET)
        return false;
    const expected = createHmac("sha256", env.RAZORPAY_KEY_SECRET)
        .update(`${orderId}|${paymentId}`)
        .digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    return a.length === b.length && timingSafeEqual(a, b);
};
//# sourceMappingURL=razorpayService.js.map