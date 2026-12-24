import { n as tokens } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/razorpay-Bszo-8y9.js
var CHECKOUT_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";
var PaymentCancelledError = class extends Error {};
var PaymentFailedError = class extends Error {
	paymentId;
	constructor(message, paymentId) {
		super(message);
		this.paymentId = paymentId;
	}
};
var loadRazorpay = () => new Promise((resolve) => {
	if (window.Razorpay) {
		resolve(true);
		return;
	}
	const existing = document.querySelector(`script[src="${CHECKOUT_SCRIPT_URL}"]`);
	const script = existing ?? document.createElement("script");
	script.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
	script.addEventListener("error", () => resolve(false));
	if (!existing) {
		script.src = CHECKOUT_SCRIPT_URL;
		script.async = true;
		document.body.appendChild(script);
	}
});
var openRazorpayCheckout = (input) => new Promise((resolve, reject) => {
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
			contact: `+91${input.prefill.phone}`
		},
		theme: { color: tokens.brand },
		handler: (response) => resolve({
			razorpayOrderId: response.razorpay_order_id,
			razorpayPaymentId: response.razorpay_payment_id,
			razorpaySignature: response.razorpay_signature
		}),
		retry: { enabled: false },
		modal: { ondismiss: () => reject(new PaymentCancelledError("Payment cancelled.")) }
	});
	checkout.on("payment.failed", (response) => reject(new PaymentFailedError(response.error?.description ?? "Payment failed.", response.error?.metadata?.payment_id)));
	checkout.open();
});
//#endregion
export { openRazorpayCheckout as i, PaymentFailedError as n, loadRazorpay as r, PaymentCancelledError as t };
