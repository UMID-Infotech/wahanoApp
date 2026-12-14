// wahano-insurance/server/services/cashfreeService.ts
//
// Thin Cashfree Payments wrapper (REST API, no extra npm package needed).
// Keys come from the server .env only — the secret never goes to the browser.
import { env } from "../config/env.js";
import { PaymentError } from "./razorpayService.js";
const API_VERSION = "2023-08-01";
const baseUrl = () => env.CASHFREE_MODE === "production"
    ? "https://api.cashfree.com/pg"
    : "https://sandbox.cashfree.com/pg";
export const isCashfreeConfigured = () => Boolean(env.CASHFREE_APP_ID && env.CASHFREE_SECRET);
const call = async (path, method, body) => {
    if (!isCashfreeConfigured()) {
        throw new PaymentError("Online payment is not available right now. Please try again later.");
    }
    let response;
    try {
        response = await fetch(`${baseUrl()}${path}`, {
            method,
            headers: {
                "x-client-id": env.CASHFREE_APP_ID,
                "x-client-secret": env.CASHFREE_SECRET,
                "x-api-version": API_VERSION,
                "Content-Type": "application/json",
            },
            ...(body ? { body: JSON.stringify(body) } : {}),
        });
    }
    catch (error) {
        console.error("Cashfree request failed:", error);
        throw new PaymentError("Could not reach the payment gateway. Please try again.");
    }
    const data = (await response.json().catch(() => null));
    if (!response.ok || !data) {
        console.error("Cashfree error:", response.status, data?.code, data?.message);
        throw new PaymentError("The payment gateway could not process this request. Please try again.");
    }
    return data;
};
export const createCashfreeOrder = (input) => call("/orders", "POST", {
    order_id: input.orderId,
    order_amount: input.amountInRupees,
    order_currency: "INR",
    customer_details: {
        customer_id: `cust_${input.customer.phone}`,
        customer_name: input.customer.name,
        customer_email: input.customer.email,
        customer_phone: input.customer.phone,
    },
    ...(input.note ? { order_note: input.note } : {}),
});
export const fetchCashfreeOrder = (orderId) => call(`/orders/${encodeURIComponent(orderId)}`, "GET");
export const fetchCashfreePayments = (orderId) => call(`/orders/${encodeURIComponent(orderId)}/payments`, "GET");
//# sourceMappingURL=cashfreeService.js.map