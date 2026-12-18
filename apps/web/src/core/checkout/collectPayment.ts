import {
  loadRazorpay,
  openRazorpayCheckout,
  type RazorpaySuccess,
} from "../payments/razorpay";

type Options = Parameters<typeof openRazorpayCheckout>[0];

// Only collect evidence. The service must submit it to its own server verifier.
export async function collectPayment(
  options: Options,
  unavailable: string,
): Promise<RazorpaySuccess> {
  if (!options.keyId || !options.orderId || options.currency !== "INR" ||
      !Number.isSafeInteger(options.amount) || options.amount <= 0)
    throw new Error("Invalid payment order.");
  if (!(await loadRazorpay())) throw new Error(unavailable);
  return openRazorpayCheckout(options);
}
