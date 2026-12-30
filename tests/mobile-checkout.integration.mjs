import {paymentConsent} from "./payment-consent.fixture.mjs";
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
  const { baseline, activeRules } =
    await import("../server/modules/rules/rules.ts");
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
  const start=()=>request("/orders/payment-order",{...input,walletVersion:quote.body.version},browser.cookie);
  assert.equal((await start()).status,403);
  input.consent=await paymentConsent(service.id);
  const accepted=input.consent.paymentVersion;
  input.consent.paymentVersion="stale";
  assert.equal((await start()).status,403);
  input.consent.paymentVersion=accepted;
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
  // MOBILE-13: real checkout receipt is visible from the driver history,
  // with provider activation kept separate from settlement.
  const deniedHistory = await request("/driver/purchase-history");
  assert.equal(deniedHistory.status, 401);
  let history = await request(
    "/driver/purchase-history",
    undefined,
    browser.cookie,
  );
  assert.equal(history.status, 200, JSON.stringify(history.body));
  assert.equal(history.body.purchases.length, 1);
  assert.equal(history.body.purchases[0].paymentStatus, "free");
  assert.equal(history.body.payments.length, 1);
  assert.equal(history.body.payments[0].amountPaise, 0);
  const { Payment, Wallet, Batch, Ledger } =
    await import("../server/modules/finance/models.ts");
  const { Checkout } = await import("../server/modules/finance/wallet.ts");
  const { Plan: ReviewPlan, Subscription } =
    await import("../server/modules/reviews/models.ts");
  const review = await Service.create({
    code: "REVIEW_RATING",
    slug: "review",
    name: "Test Review",
    isActive: true,
    mobileVisible: true,
    purchaseEnabled: true,
  });
  const rate = await ReviewPlan.create({
    service: review._id,
    name: "Review annual",
    days: 365,
    pricePaise: 10000,
    costPaise: 0,
    gstPercent: 0,
    active: true,
  });
  const other = new mongoose.Types.ObjectId();
  const now = new Date();
  const expired = await Subscription.create({
    driver: account._id,
    plan: rate._id,
    terms: { name: rate.name, days: 365, pricePaise: 10000, costPaise: 0 },
    startsAt: new Date(+now - 366 * 86400000),
    endsAt: new Date(+now - 86400000),
    status: "active",
    discountPercent: 0,
  });
  const walletRule = await activeRules("wallet");
  const common = {
    service: review._id,
    source: "direct",
    rules: walletRule.id,
    gateway: "razorpay",
    pricePaise: 10000,
    discountPaise: 0,
    taxPaise: 0,
    walletPaise: 0,
    amountPaise: 10000,
    costPaise: 0,
    commissionPaise: 0,
  };
  const paid = await Payment.create({
    ...common,
    driver: account._id,
    subscription: expired._id,
    status: "successful",
    orderId: "order_history_paid",
    paymentId: "pay_history_paid",
    verifiedAt: now,
  });
  await Payment.create({
    ...common,
    driver: other,
    status: "failed",
    orderId: "order_other_private",
  });
  const ticketData = {
    driver: account._id,
    fingerprint: "test",
    rules: walletRule.id,
    rate: 100,
    credit: 0,
    discount: 0,
    gst: 0,
    total: 99,
    state: "open",
    plan: { name: { en: "Demo cover" } },
  };
  await Checkout.create({
    ...ticketData,
    orderId: "order_failed",
    outcome: "failed",
    failedPaymentId: "pay_failed",
  });
  await Checkout.create({
    ...ticketData,
    orderId: "order_pending",
    outcome: "unverified",
  });
  await Checkout.create({
    ...ticketData,
    driver: other,
    orderId: "order_other_ticket",
  });
  const wallet = await Wallet.findOneAndUpdate(
    { driver: account._id },
    { $set: { unused: 12 } },
    { upsert: true, returnDocument: "after" },
  );
  const batch = await Batch.create({
    wallet: wallet._id,
    payment: paid._id,
    rules: walletRule.id,
    issued: 15,
    remaining: 12,
    unlockAt: new Date(0),
  });
  await Ledger.create({
    wallet: wallet._id,
    payment: paid._id,
    batch: batch._id,
    kind: "credit",
    coins: 15,
    coinPaise: 100,
  });
  history = await request(
    "/driver/purchase-history",
    undefined,
    browser.cookie,
  );
  assert.equal(history.status, 200);
  assert.equal(history.body.purchases.length, 4);
  assert.equal(history.body.payments.length, 4);
  assert.equal(
    history.body.purchases.find((p) => p.id === expired.id).status,
    "expired",
  );
  assert.deepEqual(
    history.body.purchases.find((p) => p.id === expired.id).renewal,
    { slug: "review", plan: rate.id },
  );
  assert.equal(
    history.body.payments.find((p) => p.orderId === "order_failed").status,
    "failed",
  );
  assert.equal(
    history.body.payments.find((p) => p.orderId === "order_pending").status,
    "pending",
  );
  assert.ok(!JSON.stringify(history.body).includes("order_other"));
  const walletResult = await request(
    "/driver/wallet",
    undefined,
    browser.cookie,
  );
  assert.equal(walletResult.status, 200);
  assert.equal(walletResult.body.account.available, 12);
  assert.equal(walletResult.body.account.earned, 15);
  assert.equal(walletResult.body.account.redeemed, 3);
  assert.equal(
    walletResult.body.account.value,
    12 * walletResult.body.rules.coinPaise,
  );
  await Service.updateOne({ _id: review._id }, { mobileVisible: false });
  history = await request(
    "/driver/purchase-history",
    undefined,
    browser.cookie,
  );
  assert.equal(
    history.body.purchases.find((p) => p.id === expired.id).renewal,
    undefined,
  );
  assert.equal(history.body.purchases.length, 4);
  await Service.updateOne({ _id: service._id }, { mobileVisible: false });
  assert.equal(
    (await request("/orders/wallet-quote", input, browser.cookie)).status,
    400,
  );
  // A matching contact cannot reveal a Safar purchase linked to a different user.
  const { _id, freeKey, walletCheckout, ...legacyFields } =
    application.toObject();
  await Application.collection.insertOne({
    ...legacyFields,
    user: other,
    applicationNumber: "OTHER-PRIVATE",
  });
  await Application.collection.insertOne({
    ...legacyFields,
    user: null,
    applicationNumber: "LEGACY-OWN",
  });
  history = await request(
    "/driver/purchase-history",
    undefined,
    browser.cookie,
  );
  assert.ok(history.body.purchases.some((p) => p.reference === "LEGACY-OWN"));
  assert.ok(
    !history.body.purchases.some((p) => p.reference === "OTHER-PRIVATE"),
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
