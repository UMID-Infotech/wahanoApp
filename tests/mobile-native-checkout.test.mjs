import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {
  beginPurchase,
  previewPurchase,
  verifyPurchase,
  validQuote,
  dismissPurchase,
} from "../apps/mobile/src/api/checkoutApi.ts";
import {
  gatewayHtml,
  readGatewayEvent,
  paymentAppUrl,
} from "../apps/mobile/src/components/payments/gatewayBridge.ts";
const key = "4b29db17-0393-4f9a-a464-015b66ef301e";
const order = {
  keyId: "rzp_test_example",
  orderId: "order_example",
  currency: "INR",
  amount: 10000,
};
const proof = {
  razorpayOrderId: order.orderId,
  razorpayPaymentId: "pay_example",
  razorpaySignature: "a".repeat(64),
};
const input = {
  kind: "safar",
  planId: "safar-id",
  coupon: "CODE",
  driver: {
    firstName: "Local",
    lastName: "Driver",
    phone: "6000000001",
    email: "test@example.invalid",
    businessName: "Local transport",
    businessType: "individual",
  },
};
function responses(t, rows) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    calls.push({
      path: new URL(url).pathname,
      body: JSON.parse(init.body ?? "{}"),
      credentials: init.credentials,
    });
    const row = rows.shift();
    assert.ok(row, "unexpected request");
    return new Response(JSON.stringify(row[1]), { status: row[0] });
  });
  return calls;
}
test("Safar checkout uses server price, opens gateway only for exact order and verifies same driver/plan", async (t) => {
  const calls = responses(t, [
    [
      200,
      {
        version: "v",
        requestKey: key,
        subtotal: 100,
        couponDiscount: 10,
        discount: 0,
        gst: 10,
        total: 100,
      },
    ],
    [
      200,
      {
        paymentRequired: true,
        payment: order,
        checkout: "ticket",
        reportToken: "report",
      },
    ],
    [201, { success: true, application: { applicationNumber: "WAH-DEMO" } }],
  ]);
  const q = await previewPurchase(input);
  assert.ok(validQuote(q));
  assert.equal(q.discount, 1000);
  const result = await beginPurchase(input, q);
  assert.equal(result.attempt.order.orderId, order.orderId);
  assert.equal(calls[1].body.walletVersion, "v");
  assert.equal(calls[1].body.channel, "mobile");
  assert.equal(calls.length, 2);
  assert.equal(
    (await verifyPurchase(result.attempt, proof)).reference,
    "WAH-DEMO",
  );
  assert.equal(calls[2].body.planId, input.planId);
  assert.equal(calls[2].body.driver.phone, input.driver.phone);
  assert.ok(calls.every((c) => c.credentials === "include"));
});
test("review subscription free purchase completes without opening Razorpay", async (t) => {
  const calls = responses(t, [
    [
      200,
      {
        version: "v",
        requestKey: key,
        price: 1000,
        reduction: 1000,
        walletPaise: 0,
        tax: 0,
        total: 0,
        couponApplied: true,
      },
    ],
    [200, { activated: true }],
  ]);
  const i = { kind: "review", planId: "review-id", coupon: "FREE" };
  const q = await previewPurchase(i);
  assert.deepEqual(await beginPurchase(i, q), { receipt: {} });
  assert.equal(calls[1].body.requestKey, key);
});
test("mismatched total or proof never invokes verification", async (t) => {
  const q = {
    version: "v",
    requestKey: key,
    subtotal: 10000,
    discount: 0,
    wallet: 0,
    gst: 0,
    total: 10000,
  };
  const calls = responses(t, [[200, { ...order, amount: 9999 }]]);
  await assert.rejects(
    beginPurchase({ kind: "review", planId: "A", coupon: "" }, q),
    /could not be confirmed/i,
  );
  assert.equal(calls.length, 1);
  await assert.rejects(
    verifyPurchase(
      { input, quote: q, order },
      { ...proof, razorpayOrderId: "order_other" },
    ),
    /mismatch/i,
  );
  assert.equal(calls.length, 1);
});
test("review captured payment needs backend confirmation and retains original reference on verification error", async (t) => {
  const q = {
    version: "v",
    requestKey: key,
    subtotal: 10000,
    discount: 0,
    wallet: 0,
    gst: 0,
    total: 10000,
  };
  const calls = responses(t, [
    [200, order],
    [502, { message: "Pending" }],
    [200, { activated: true }],
  ]);
  const { attempt } = await beginPurchase(
    { kind: "review", planId: "A", coupon: "" },
    q,
  );
  await assert.rejects(verifyPurchase(attempt, proof), /Pending/);
  assert.deepEqual(await verifyPurchase(attempt, proof), {});
  assert.deepEqual(calls[1].body, calls[2].body);
});
test("Razorpay-only HTML callback posts success, never a local receipt; malicious description escaped", () => {
  const html = gatewayHtml(
    order,
    "</script><script>bad()</script>",
    { name: "Test", email: "", contact: "+916000000001" },
    "#102060",
  );
  assert.ok(!html.includes("<script>bad()"));
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  let options, sent;
  class Razorpay {
    constructor(o) {
      options = o;
    }
    on() {}
    open() {}
  }
  const document = {
    createElement: () => ({}),
    head: { appendChild: (s) => s.onload() },
  };
  vm.runInNewContext(script, {
    document,
    Razorpay,
    window: { ReactNativeWebView: { postMessage: (msg) => (sent = msg) } },
  });
  assert.equal(options.order_id, order.orderId);
  assert.equal(options.amount, order.amount);
  options.handler({
    razorpay_order_id: order.orderId,
    razorpay_payment_id: proof.razorpayPaymentId,
    razorpay_signature: proof.razorpaySignature,
  });
  assert.deepEqual(readGatewayEvent(sent, order.orderId), {
    type: "success",
    proof,
  });
  assert.equal(readGatewayEvent(sent, "order_other"), null);
  assert.equal(readGatewayEvent('{"type":"success"}', order.orderId), null);
  options.modal.ondismiss();
  assert.deepEqual(readGatewayEvent(sent, order.orderId), { type: "dismiss" });
});
test("only recognised UPI links leave the app; arbitrary intent fallbacks ignored", () => {
  assert.equal(paymentAppUrl("upi://pay?pa=demo"), "upi://pay?pa=demo");
  assert.equal(
    paymentAppUrl(
      "intent://pay?pa=demo#Intent;scheme=upi;package=some.upi;end",
    ),
    "upi://pay?pa=demo",
  );
  assert.equal(paymentAppUrl("intent://other#Intent;scheme=evil;end"), null);
  assert.equal(paymentAppUrl("javascript:alert(1)"), null);
});

test("failed payment cannot be marked released on an ambiguous backend response", async (t) => {
  const q = {
    version: "v",
    requestKey: key,
    subtotal: 10000,
    discount: 0,
    wallet: 0,
    gst: 0,
    total: 10000,
  };
  const a = {
    input: { kind: "review", planId: "A", coupon: "" },
    quote: q,
    order,
  };
  const calls = responses(t, [
    [200, { success: true, released: false }],
    [200, { success: true, released: true }],
  ]);
  assert.equal(await dismissPurchase(a, "pay_example"), false);
  assert.equal(await dismissPurchase(a, "pay_example"), true);
  assert.equal(calls[0].body.orderId, order.orderId);
});
