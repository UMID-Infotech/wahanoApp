import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";

test("checkout registers the OTP driver once, safely transfers the session, and fills only temporary email", async (t) => {
  process.argv.push("--demo", "--local");
  process.env.JWT_SECRET = randomUUID();
  const db = "mobile_checkout_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db, {
    serverSelectionTimeoutMS: 5000,
  });
  t.after(async () => {
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const { default: User } = await import("../server/modules/users/User.ts");
  const { default: auth } =
    await import("../server/modules/auth/authRoutes.ts");
  const { default: driver } =
    await import("../server/modules/drivers/driverRoutes.ts");
  const { default: orders } =
    await import("../server/modules/safar-suraksha/safarSurakshaApplicationRoutes.ts");
  const { default: plans } =
    await import("../server/modules/safar-suraksha/safarSurakshaPlanRoutes.ts");
  const { default: Service } =
    await import("../server/modules/services/Service.ts");
  const { default: Plan } =
    await import("../server/modules/safar-suraksha/SafarSurakshaPlan.ts");
  const { baseline } = await import("../server/modules/rules/rules.ts");
  await baseline();
  await User.init();
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/driver", driver)
    .use("/orders", orders)
    .use("/plans", plans)
    .listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.address().port;
  async function request(path, body, cookie) {
    const res = await fetch(base + path, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        "Content-Type": "application/json",
        ...(cookie ? { cookie } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    return {
      status: res.status,
      body: await res.json(),
      cookie: res.headers.get("set-cookie")?.split(";")[0],
    };
  }
  const phone = "6000000001";
  let otp;
  const log = console.log;
  t.mock.method(console, "log", (...args) => {
    const result = /\b(\d{4})$/.exec(String(args[0]));
    if (result) otp = result[1];
    else log(...args);
  });
  const challenge = await request("/auth/driver-otp/request", { phone });
  assert.equal(challenge.status, 200);
  assert.equal(await User.countDocuments({ phone }), 0);
  assert.match(otp, /^\d{4}$/);
  const registered = await request("/auth/driver-otp/verify", {
    phone,
    challenge: challenge.body.challenge,
    code: otp,
  });
  assert.equal(registered.status, 200);
  assert.equal(await User.countDocuments({ phone }), 1);
  const account = await User.findOne({ phone });
  assert.match(account.email, /@driver\.invalid$/);
  assert.equal((await request("/auth/checkout-grant", {})).status, 401);
  const grant = await request("/auth/checkout-grant", {}, registered.cookie);
  assert.equal(grant.status, 200);
  assert.match(grant.body.grant, /^[a-f0-9]{24}\.[a-f0-9]{64}$/);
  const stored = await User.findById(account._id).select("+checkoutGrantHash");
  assert.notEqual(stored.checkoutGrantHash, grant.body.grant.split(".")[1]);
  assert.equal(stored.toJSON().checkoutGrantHash, undefined);
  const results = await Promise.all([
    request("/auth/checkout-exchange", { grant: grant.body.grant }),
    request("/auth/checkout-exchange", { grant: grant.body.grant }),
  ]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 401]);
  const browser = results.find((r) => r.status === 200);
  assert.equal(
    (await request("/auth/me", undefined, browser.cookie)).body.user.id,
    String(account._id),
  );
  const email = "checkout@example.invalid";
  assert.equal(
    (
      await request(
        "/driver/profile/checkout-contact",
        { email, name: "Local Driver" },
        browser.cookie,
      )
    ).status,
    200,
  );
  assert.equal((await User.findById(account._id)).email, email);
  assert.equal(
    (
      await request(
        "/driver/profile/checkout-contact",
        { email: "other@example.invalid", name: "Other" },
        browser.cookie,
      )
    ).status,
    409,
  );
  assert.equal(await User.countDocuments({ phone }), 1);
  const service = await Service.create({
    code: "SAFAR_SURAKSHA",
    slug: "safar",
    name: "Test Safar",
    isActive: true,
    mobileVisible: true,
    webVisible: false,
  });
  const local = (en) => ({ en, hi: en, hinglish: en });
  const plan = await Plan.create({
    slug: "demo-mobile-cover",
    serviceId: service._id,
    serviceCode: "SAFAR_SURAKSHA",
    provider: { name: "Demo" },
    providerPlanId: 157,
    status: "active",
    name: local("Demo cover"),
    summary: local("Assistance"),
    tagline: local("Support"),
    audience: local("Drivers"),
    price: { amount: 0, gstPercent: 18, isPlaceholder: false },
    validityDays: 84,
    purchaseCostPaise: 0,
    image: { card: "/favicon.png" },
    highlights: [{ icon: "shield", text: local("Assistance") }],
    benefits: [],
    ctas: {
      explore: { label: local("Explore") },
      purchase: { label: local("Buy") },
    },
  });
  assert.equal((await request("/plans")).body.plans.length, 0);
  assert.equal((await request("/plans?channel=mobile")).body.plans.length, 1);
  const input = {
    channel: "mobile",
    useWallet: true,
    planId: plan.id,
    driver: {
      firstName: "Local",
      lastName: "Driver",
      phone,
      email,
      businessName: "Local Transport",
      businessType: "individual",
    },
  };
  assert.equal((await request("/orders/wallet-quote", input)).status, 401);
  assert.equal(
    (
      await request(
        "/orders/wallet-quote",
        { ...input, driver: { ...input.driver, phone: "6000000002" } },
        browser.cookie,
      )
    ).status,
    400,
  );
  const quote = await request("/orders/wallet-quote", input, browser.cookie);
  assert.equal(quote.status, 200, JSON.stringify(quote.body));
  assert.equal(quote.body.total, 0);
  assert.equal(quote.body.subtotal, 0);
  assert.equal(quote.body.couponDiscount, 0);
  assert.match(quote.body.requestKey, /^[a-f0-9-]{36}$/i);
  const order = await request(
    "/orders/payment-order",
    { ...input, walletVersion: quote.body.version },
    browser.cookie,
  );
  assert.equal(order.status, 200, JSON.stringify(order.body));
  assert.equal(order.body.paymentRequired, false);
  const placed = await request(
    "/orders",
    { ...input, checkout: order.body.checkout, freeKey: randomUUID() },
    browser.cookie,
  );
  assert.equal(placed.status, 201, JSON.stringify(placed.body));
  const { default: Application } =
    await import("../server/modules/safar-suraksha/SafarSurakshaApplication.ts");
  const application = await Application.findOne({
    applicationNumber: placed.body.application.applicationNumber,
  });
  assert.equal(String(application.user), String(account._id));
  assert.equal(await User.countDocuments({ phone }), 1);
  await Service.updateOne({ _id: service._id }, { mobileVisible: false });
  assert.equal(
    (await request("/orders/wallet-quote", input, browser.cookie)).status,
    400,
  );
  const next = await request("/auth/checkout-grant", {}, registered.cookie);
  await User.updateOne(
    { _id: account._id },
    { $set: { checkoutGrantExpiresAt: new Date(0) } },
  );
  assert.equal(
    (await request("/auth/checkout-exchange", { grant: next.body.grant }))
      .status,
    401,
  );
  const revoked = await request("/auth/checkout-grant", {}, registered.cookie);
  await User.updateOne({ _id: account._id }, { $inc: { sessionVersion: 1 } });
  assert.equal(
    (await request("/auth/checkout-exchange", { grant: revoked.body.grant }))
      .status,
    401,
  );
  assert.equal(
    (await request("/auth/me", undefined, browser.cookie)).status,
    401,
  );
});
