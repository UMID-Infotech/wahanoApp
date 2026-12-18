import test from "node:test";
import assert from "node:assert/strict";
import { build } from "vite";
import { resolve } from "node:path";

test("shared checkout validates the server order and returns only gateway evidence", async (t) => {
  const result = await build({
    configFile: false, publicDir: false, logLevel: "silent",
    resolve: { alias: { "@theme": resolve("packages/theme") } },
    build: { write: false, lib: { entry: "apps/web/src/core/checkout/collectPayment.ts", formats: ["es"] } },
  });
  const code = [result].flat()[0].output.find((item) => item.isEntry).code;
  const { collectPayment } = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
  let opens = 0;
  let cancel = false;
  const original = globalThis.window;
  t.after(() => {
    if (original === undefined) delete globalThis.window;
    else globalThis.window = original;
  });
  globalThis.window = { Razorpay: class {
    constructor(input) { this.input = input; }
    on() {}
    open() {
      opens++;
      if (cancel) return this.input.modal.ondismiss();
      this.input.handler({ razorpay_order_id: this.input.order_id,
        razorpay_payment_id: "payment", razorpay_signature: "fixture" });
    }
  }};
  const order = { keyId: "fixture", amount: 11800, currency: "INR", orderId: "order",
    description: "Plan", prefill: { name: "", email: "", phone: "" } };
  for (const invalid of [{ amount: 0 }, { amount: 1.1 }, { currency: "USD" }, { orderId: "" }])
    await assert.rejects(collectPayment({ ...order, ...invalid }), /Invalid payment order/);
  assert.equal(opens, 0);
  assert.deepEqual(await collectPayment(order), {
    razorpayOrderId: "order", razorpayPaymentId: "payment", razorpaySignature: "fixture"
  });
  cancel = true;
  await assert.rejects(collectPayment(order), /cancelled/);
  assert.equal(opens, 2);
});
