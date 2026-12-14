// wahano-insurance/src/insurance/get-insured/razorpay.ts
//
// Loads Razorpay's checkout.js on demand and opens the payment popup.
// Only the PUBLIC key id is used here (it comes from our server) — the secret stays on the server.

const CHECKOUT_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

export interface RazorpaySuccess {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureEvent {
  error?: { description?: string };
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    callback: (response: RazorpayFailureEvent) => void,
  ) => void;
}

interface RazorpayOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: RazorpayHandlerResponse) => void;
  modal: { ondismiss: () => void };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

// The person closed the popup without paying
export class PaymentCancelledError extends Error {}

// Razorpay reported that the payment failed (declined card, bank error, ...)
export class PaymentFailedError extends Error {}

export const loadRazorpay = (): Promise<boolean> =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${CHECKOUT_SCRIPT_URL}"]`,
    );

    const script = existing ?? document.createElement("script");

    script.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
    script.addEventListener("error", () => resolve(false));

    if (!existing) {
      script.src = CHECKOUT_SCRIPT_URL;
      script.async = true;
      document.body.appendChild(script);
    }
  });

interface OpenCheckoutInput {
  keyId: string;
  orderId: string;
  amount: number; // paise
  currency: string;
  description: string;
  prefill: { name: string; email: string; phone: string };
}

export const openRazorpayCheckout = (
  input: OpenCheckoutInput,
): Promise<RazorpaySuccess> =>
  new Promise((resolve, reject) => {
    const Razorpay = window.Razorpay;

    if (!Razorpay) {
      reject(new PaymentFailedError("Razorpay is not loaded."));
      return;
    }

    const checkout = new Razorpay({
      key: input.keyId,
      order_id: input.orderId,
      amount: input.amount,
      currency: input.currency,
      name: "Wahano",
      description: input.description,
      prefill: {
        name: input.prefill.name,
        email: input.prefill.email,
        contact: `+91${input.prefill.phone}`,
      },
      theme: { color: "#059669" },
      handler: (response) =>
        resolve({
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        }),
      modal: {
        ondismiss: () =>
          reject(new PaymentCancelledError("Payment cancelled.")),
      },
    });

    checkout.on("payment.failed", (response) =>
      reject(
        new PaymentFailedError(
          response.error?.description ?? "Payment failed.",
        ),
      ),
    );

    checkout.open();
  });
