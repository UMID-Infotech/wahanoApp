import type { TermsAcceptance } from "./legal";
import { apiRequest } from "./apiClient";
import type { GatewayOrder, PaymentProof } from "./checkoutApi";

export const startCombo = (id: string, driver?: unknown, coupon?: string) =>
  apiRequest<{ id: string }>(base + "/combo/" + encodeURIComponent(id), {
    method: "POST",
    body: { driver, coupon },
  });
export const retryCombo = (id: string) =>
  apiRequest<{ pending: string[] }>(
    base + "/" + encodeURIComponent(id) + "/activate",
    { method: "POST" },
  );
export type Bill = {
  comboPending?: string[];
  _id: string;
  driver: string;
  service: { _id: string; name: string } | null;
  purpose: string;
  instructions?: string;
  amountPaise: number;
  status: "pending" | "failed" | "paid" | "cancelled";
  createdAt: string;
  history?: {
    status: string;
    at: string;
    paymentId?: string;
    orderId?: string;
  }[];
};
const base = "/api/driver/payment-requests";
export async function listBills() {
  const { rows } = await apiRequest<{ rows: Bill[] }>(base);
  return rows;
}
export const money = (paise: number) =>
  "₹" +
  (paise / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export const when = (value: string) =>
  new Date(value).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }) + " IST";
export const payable = (bill: Bill) =>
  bill.status === "pending" || bill.status === "failed";
export const billRoute = (id: string) => ({
  pathname: "/payment-request" as const,
  params: { id },
});
export async function openBill(bill: Bill, termsAcceptance: TermsAcceptance) {
  if (!payable(bill)) throw Error("This request is no longer payable.");
  const order = await apiRequest<GatewayOrder>(
    base + "/" + encodeURIComponent(bill._id) + "/order",
    { method: "POST", body: { termsAcceptance }, timeoutMs: 30000 },
  );
  if (
    !order?.keyId ||
    !order.orderId ||
    order.currency !== "INR" ||
    order.amount !== bill.amountPaise ||
    !Number.isSafeInteger(order.amount) ||
    order.amount <= 0
  )
    throw Error("Order details do not match. Refresh the request.");
  return order;
}
export type Result =
  | { type: "success"; proof: PaymentProof }
  | { type: "failed"; orderId: string; paymentId: string };
export async function reconcileBill(id: string, result: Result) {
  const success = result.type === "success";
  const response = await apiRequest<{ status: Bill["status"] }>(
    base + "/" + encodeURIComponent(id) + (success ? "/verify" : "/failure"),
    {
      method: "POST",
      timeoutMs: 30000,
      body: success
        ? result.proof
        : {
            razorpayOrderId: result.orderId,
            razorpayPaymentId: result.paymentId,
          },
    },
  );
  if (response.status !== "paid" && response.status !== "failed")
    throw Error("Confirmation pending");
  return response.status;
}

export async function checkPayment(orderId: string) {
  return apiRequest<{
    status: "confirmed" | "pending" | "failed" | "review" | "open";
    message: string;
  }>("/api/driver/payments/" + encodeURIComponent(orderId) + "/check", {
    method: "POST",
    timeoutMs: 45000,
  });
}
