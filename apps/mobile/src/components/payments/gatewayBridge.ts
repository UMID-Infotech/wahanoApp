import type { GatewayOrder, PaymentProof } from "../../api/checkoutApi";
export type GatewayEvent =
  | { type: "success"; proof: PaymentProof }
  | { type: "dismiss" }
  | { type: "failed"; paymentId?: string }
  | { type: "unavailable" };
export function readGatewayEvent(
  raw: string,
  orderId: string,
): GatewayEvent | null {
  try {
    const e = JSON.parse(raw);
    if (
      e?.type === "success" &&
      e.razorpay_order_id === orderId &&
      typeof e.razorpay_payment_id === "string" &&
      /^pay_[a-zA-Z0-9]+$/.test(e.razorpay_payment_id) &&
      typeof e.razorpay_signature === "string" &&
      /^[a-f0-9]{64}$/i.test(e.razorpay_signature)
    ) {
      return {
        type: "success",
        proof: {
          razorpayOrderId: orderId,
          razorpayPaymentId: e.razorpay_payment_id,
          razorpaySignature: e.razorpay_signature,
        },
      };
    }
    if (e?.type === "dismiss" || e?.type === "unavailable")
      return { type: e.type };
    if (
      e?.type === "failed" &&
      typeof e.paymentId === "string" &&
      /^pay_[a-zA-Z0-9]+$/.test(e.paymentId)
    )
      return { type: "failed", paymentId: e.paymentId };
  } catch {
    /* Ignore malformed WebView messages. */
  }
  return null;
}
// Never embed a server session token, private key, or card data in this page.
// Escape script-breaking text from merchant-controlled descriptions/contact fields.
export function gatewayHtml(
  order: GatewayOrder,
  description: string,
  prefill: { name: string; email: string; contact: string },
  color: string,
) {
  const options = JSON.stringify({
    key: order.keyId,
    order_id: order.orderId,
    amount: order.amount,
    currency: order.currency,
    name: "Wahano",
    description,
    prefill,
    theme: { color },
    retry: { enabled: false },
  })
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><meta name="referrer" content="no-referrer"><style>body{font-family:system-ui;background:#fff;color:#101f60;text-align:center;padding:32px}</style></head><body><p>Opening Razorpay secure payment…</p><script>
  const send=(result)=>window.ReactNativeWebView?.postMessage(JSON.stringify(result));
  const script=document.createElement('script');script.src='https://checkout.razorpay.com/v1/checkout.js';
  script.onerror=()=>send({type:'unavailable'});
  script.onload=()=>{try{const options=${options};options.handler=(proof)=>send({type:'success',...proof});options.modal={ondismiss:()=>send({type:'dismiss'})};const checkout=new Razorpay(options);checkout.on('payment.failed',event=>send({type:'failed',paymentId:event.error?.metadata?.payment_id}));checkout.open();}catch{send({type:'unavailable'});}};
  document.head.appendChild(script);
  </script></body></html>`;
}

// Android gateways may emit an intent URL; extract only recognised UPI schemes,
// never an arbitrary Android activity or fallback URL.
export function paymentAppUrl(url: string): string | null {
  const allowed = /^(upi|tez|phonepe|paytmmp|bhim):\/\//i;
  if (allowed.test(url)) return url;
  const match = /^intent:\/\/([^#]+)#Intent;([^#]+);end$/i.exec(url);
  if (!match) return null;
  const scheme = /(?:^|;)scheme=(upi|tez|phonepe|paytmmp|bhim)(?:;|$)/i.exec(
    match[2] ?? "",
  );
  if (!scheme) return null;
  return scheme[1] + "://" + match[1];
}
