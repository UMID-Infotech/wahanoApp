// wahano-insurance/src/insurance/get-insured/cashfree.ts
//
// Loads Cashfree's checkout SDK on demand and opens the payment popup.
// No secret is used here — the order and its payment session are created by our server.
import { PaymentCancelledError, PaymentFailedError } from "./razorpay";

const SDK_URL = "https://sdk.cashfree.com/js/v3/cashfree.js";

export interface CashfreeSuccess {
  cashfreeOrderId: string;
}

interface CashfreeCheckoutResult {
  error?: { message?: string };
  redirect?: boolean;
  paymentDetails?: { paymentMessage?: string };
}

interface CashfreeInstance {
  checkout: (options: {
    paymentSessionId: string;
    redirectTarget: "_modal" | "_self" | "_blank";
  }) => Promise<CashfreeCheckoutResult | undefined>;
}

declare global {
  interface Window {
    Cashfree?: (config: { mode: "sandbox" | "production" }) => CashfreeInstance;
  }
}

export const loadCashfree = (): Promise<boolean> =>
  new Promise((resolve) => {
    if (window.Cashfree) {
      resolve(true);
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SDK_URL}"]`);
    const script = existing ?? document.createElement("script");

    script.addEventListener("load", () => resolve(Boolean(window.Cashfree)));
    script.addEventListener("error", () => resolve(false));

    if (!existing) {
      script.src = SDK_URL;
      script.async = true;
      document.body.appendChild(script);
    }
  });

interface OpenCheckoutInput {
  orderId: string;
  paymentSessionId: string;
  mode: "sandbox" | "production";
}

// Resolves once the popup reports a finished payment. The server still asks Cashfree whether
// the order is really paid before saving anything, so this result is never trusted on its own.
export const openCashfreeCheckout = async (
  input: OpenCheckoutInput,
): Promise<CashfreeSuccess> => {
  const factory = window.Cashfree;

  if (!factory) throw new PaymentFailedError("Cashfree is not loaded.");

  const cashfree = factory({ mode: input.mode });

  const result = await cashfree.checkout({
    paymentSessionId: input.paymentSessionId,
    redirectTarget: "_modal",
  });

  if (result?.error) {
    const message = result.error.message ?? "";

    // The person closed the popup without paying
    if (/cancel|clos|dismiss|drop/i.test(message)) {
      throw new PaymentCancelledError("Payment cancelled.");
    }

    throw new PaymentFailedError(message || "Payment failed.");
  }

  if (!result?.paymentDetails) {
    throw new PaymentCancelledError("Payment cancelled.");
  }

  return { cashfreeOrderId: input.orderId };
};