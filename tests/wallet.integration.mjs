// Run with a local MongoDB and node --import tsx --test tests/wallet.integration.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("wallet checkout, reservations, verified rewards and FIFO redemption", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  const db = "wallet_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db, {
    serverSelectionTimeoutMS: 3000,
  });
  t.after(async () => {
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const { GlobalTerms } =
    await import("../server/modules/operations/models.ts");
  await GlobalTerms.create({
    _id: 1,
    en: "Synthetic policy",
    publishedBy: new mongoose.Types.ObjectId(),
  });
  const termsAcceptance = { accepted: true, version: 1, locale: "en" };
  const { default: auth } =
    await import("../server/modules/auth/authRoutes.ts");
  const { default: admin } =
    await import("../server/modules/admin/adminRoutes.ts");
  const { default: User } = await import("../server/modules/users/User.ts");
  const { publicWebsite } =
    await import("../server/modules/services/website.ts");
  const { default: orders } =
    await import("../server/modules/safar-suraksha/safarSurakshaApplicationRoutes.ts");
  const { default: plans } =
    await import("../server/modules/safar-suraksha/safarSurakshaPlanRoutes.ts");
  const { default: driverRoutes } =
    await import("../server/modules/drivers/driverRoutes.ts");
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/driver", driverRoutes)
    .use("/admin", admin)
    .use("/website", publicWebsite)
    .use("/plans", plans)
    .use("/orders", orders)
    .listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const password = randomUUID(),
    phone = "9000000001",
    email = "driver@example.test";
  const actor = await User.create({
    name: "Test Admin",
    email: "admin@example.test",
    password,
    role: "admin",
    phone: "9000000002",
  });
  await User.create({
    name: "Test Driver",
    email,
    password,
    role: "driver",
    phone,
  });
  async function request(
    path,
    method = "GET",
    body,
    cookie = "",
    expected = 200,
  ) {
    const res = await fetch(
      "http://127.0.0.1:" + server.address().port + path,
      {
        method,
        body: JSON.stringify(body),
        headers: { "Content-Type": "application/json", cookie },
      },
    );
    const data = await res.json();
    assert.equal(res.status, expected, path + " " + data.message);
    return { ...data, cookie: res.headers.get("set-cookie")?.split(";")[0] };
  }
  const adminCookie = (
    await request("/auth/login", "POST", { email: actor.email, password })
  ).cookie;
  const login = async () =>
    (await request("/auth/login-mobile", "POST", { phone, password })).cookie;
  const old = await login();
  const { ensureServices } = await import("./service-fixtures.mjs");
  const { default: Plan } =
    await import("../server/modules/safar-suraksha/SafarSurakshaPlan.ts");
  const { default: Application } =
    await import("../server/modules/safar-suraksha/SafarSurakshaApplication.ts");
  await ensureServices();
  const local = (en) => ({ en, hi: en, hinglish: en });
  const p = await Plan.create({
    slug: "demo-cover",
    providerPlanId: 157,
    provider: { name: "Demo" },
    name: local("Demo cover"),
    summary: local("Driver assistance"),
    tagline: local("Road support"),
    audience: local("Drivers"),
    price: { amount: 1999, gstPercent: 18 },
    validityDays: 84,
    purchaseCostPaise: 9000,
    image: { card: "/favicon.png" },
    highlights: [{ icon: "shield", text: local("Assistance") }],
    benefits: [],
    ctas: {
      explore: { label: local("Explore") },
      purchase: { label: local("Buy") },
    },
  });
  const order = {
    termsAcceptance,
    planId: p.id,
    driver: {
      firstName: "Test",
      lastName: "Driver",
      phone,
      email,
      businessName: "Test Transport",
      businessType: "individual",
    },
  };
  const { env } = await import("../server/config/env.ts");
  const { createHmac } = await import("node:crypto");
  const { Wallet, Batch, Ledger, Payment } =
    await import("../server/modules/finance/models.ts");
  const { baseline } = await import("./service-fixtures.mjs");
  const { activeRules } = await import("../server/modules/rules/rules.ts");
  const { default: Coupon } =
    await import("../server/modules/coupons/Coupon.ts");
  const { Checkout } = await import("../server/modules/finance/wallet.ts");
  const { Email } = await import("../server/modules/operations/models.ts");
  const driver = await User.findOne({ email });
  await baseline();
  const rules = (await activeRules("wallet")).id;
  const wallet = await Wallet.create({ driver: driver._id, unused: 300 });
  const seed = async (n, when) =>
    Batch.create({
      payment: new mongoose.Types.ObjectId(),
      rules,
      wallet: wallet._id,
      issued: n,
      remaining: n,
      unlockAt: new Date(when),
    });
  await seed(200, 1000);
  await seed(100, 2000);
  const partner = await User.create({
    name: "Test partner",
    phone: "9000000003",
    email: "franchise@example.test",
    password,
    role: "off_role_agent",
  });
  await Coupon.create({
    code: "AGR771",
    agent: partner._id,
    commissionAmount: 200,
    status: "active",
  });
  const input = { ...order, couponCode: "AGR771", useWallet: true };
  const post = (route, body, expected = 200, cookie = old) =>
    request("/orders/" + route, "POST", body, cookie, expected);
  const quote = await post("wallet-quote", input);
  assert.deepEqual(
    [quote.spent, quote.total, quote.gst, quote.credit],
    [300, 1768.82, 269.82, 14],
  );
  assert.equal((await post("wallet-quote", order, 200, "")).spent, 0);
  await post("payment-order", input, 401, "");
  await request("/admin/wallets", "GET", undefined, old, 403);
  await request("/driver/wallet", "GET", undefined, "", 401);
  const payload = { ...input, walletVersion: quote.version };
  await post("payment-order", payload, 502);
  assert.equal((await Wallet.findById(wallet.id)).hold, undefined);
  const native = globalThis.fetch;
  let serial = 0;
  let payment;
  globalThis.fetch = async (url, options) => {
    if (String(url).startsWith("http://127.0.0.1:"))
      return native(url, options);
    assert.ok(url.startsWith("https://api.razorpay.com/v1/"));
    if (url.endsWith("/orders"))
      return Response.json({
        id: "order_" + ++serial,
        currency: "INR",
        amount: JSON.parse(options.body).amount,
      });
    return Response.json(payment);
  };
  t.after(() => {
    globalThis.fetch = native;
  });
  env.RAZORPAY_KEY_ID = "test";
  env.RAZORPAY_KEY_SECRET = randomUUID();
  const mockGateway = globalThis.fetch;
  const compete = () =>
    native(
      "http://127.0.0.1:" + server.address().port + "/orders/payment-order",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: old },
        body: JSON.stringify(payload),
      },
    );
  const attempts = await Promise.all([compete(), compete()]);
  assert.deepEqual(attempts.map((a) => a.status).sort(), [200, 409]);
  const start = await attempts.find((a) => a.ok).json();
  assert.equal(start.payment.amount, 176882);
  await post("payment-order", payload, 409);
  assert.equal(
    (await request("/driver/wallet", "GET", undefined, old)).account.reserved,
    300,
  );
  await post(
    "payment-attempt",
    {
      orderId: start.payment.orderId,
      reportToken: start.reportToken,
      dismissed: true,
    },
    200,
    "",
  );
  await post("cancel-wallet", { checkout: start.checkout });
  const sign = (data, status) => {
    payment = {
      id: "pay_" + serial,
      order_id: data.payment.orderId,
      currency: "INR",
      amount: data.payment.amount,
      status,
    };
    return {
      ...payload,
      razorpayOrderId: payment.order_id,
      razorpayPaymentId: payment.id,
      razorpaySignature: createHmac("sha256", env.RAZORPAY_KEY_SECRET)
        .update(payment.order_id + "|" + payment.id)
        .digest("hex"),
    };
  };
  const fail = sign(await post("payment-order", payload), "failed");
  await post("verify-payment", fail, 400);
  assert.equal((await Wallet.findById(wallet.id)).unused, 300);
  const paid = sign(await post("payment-order", payload), "captured");
  await post("verify-payment", { ...paid, razorpaySignature: "wrong" }, 400);
  await post("verify-payment", { ...paid, couponCode: "" }, 400);
  payment.amount++;
  await post("verify-payment", paid, 400);
  payment.amount--;
  const result = await post("verify-payment", paid, 201);
  assert.equal(result.application.walletDiscountPaise, 30000);
  await post("verify-payment", paid);
  assert.equal(await Application.countDocuments(), 1);
  assert.equal(await Payment.countDocuments(), 1);
  assert.equal(await Ledger.countDocuments(), 3);
  assert.equal(await Email.countDocuments({ event: /^admin.wallet/ }), 2);
  assert.equal((await Wallet.findById(wallet.id)).unused, 14);
  const detail = await request(
    "/admin/wallets/" + driver.id,
    "GET",
    undefined,
    adminCookie,
  );
  assert.equal(detail.account.locked, 14);
  assert.equal(detail.account.available, 0);
  assert.equal(detail.entries.length, 3);
  assert.equal((await Payment.findOne()).commissionPaise, 20000);
  const first = await seed(800, 3000),
    second = await seed(1200, 4000);
  await Wallet.updateOne({ _id: wallet._id }, { $inc: { unused: 2000 } });
  const full = await post("wallet-quote", input);
  assert.equal(full.total, 0);
  const zero = await post("payment-order", {
    ...input,
    walletVersion: full.version,
  });
  assert.equal(zero.paymentRequired, false);
  const free = { ...input, checkout: zero.checkout };
  await post("", free, 201);
  await post("", free);
  assert.equal((await Batch.findById(first.id)).remaining, 0);
  assert.equal((await Batch.findById(second.id)).remaining, 201);
  assert.equal(
    (await Payment.findOne({ gateway: "wallet" })).commissionPaise,
    0,
  );
  assert.equal(await Ledger.countDocuments({ kind: "credit" }), 1);
  assert.equal(await Checkout.countDocuments({ state: "complete" }), 2);
  assert.equal(
    (await request("/admin/wallets", "GET", undefined, adminCookie)).accounts[0]
      .available,
    201,
  );

  // Another driver's login must not enable the customer's coins.
  const guest = {
    ...order,
    driver: { ...order.driver, email: "new@example.test", phone: "9000000009" },
  };
  const guestQuote = await post("wallet-quote", { ...guest, useWallet: true });
  assert.equal(guestQuote.spent, 0);
  const guestOrder = await post("payment-order", guest, 200, "");
  const signed = sign(guestOrder, "captured");
  const guestPaid = { ...signed, ...guest, couponCode: "", useWallet: false };
  await post("verify-payment", guestPaid, 201, "");
  const newDriver = await User.findOne({ email: guest.driver.email });
  assert.equal((await Wallet.findOne({ driver: newDriver._id })).unused, 19);
  assert.equal(
    (await request("/driver/wallet", "GET", undefined, old)).account.available,
    201,
  );
  const later = await post("wallet-quote", input);
  const next = { ...input, walletVersion: later.version };
  const abandoned = await post("payment-order", next);
  await Wallet.updateOne({ _id: wallet._id }, { holdUntil: new Date(0) });
  const retry = await post("payment-order", next);
  await post("cancel-wallet", { checkout: abandoned.checkout });
  assert.equal(
    (await request("/driver/wallet", "GET", undefined, old)).account.reserved,
    201,
  );
  await post("cancel-wallet", { checkout: retry.checkout });
  const delayed = sign(retry, "captured");
  await post("verify-payment", delayed, 201);
  assert.equal(
    (await request("/driver/wallet", "GET", undefined, old)).account.available,
    0,
  );
  await post("payment-order", next, 409);

  const report = () =>
    request("/admin/purchases", "GET", undefined, adminCookie);
  await request("/admin/purchases", "GET", undefined, old, 403);
  const bad = await post("payment-order", guest, 200, "");
  const badPay = sign(bad, "failed");
  const notice = {
    orderId: bad.payment.orderId,
    reportToken: bad.reportToken,
    paymentId: badPay.razorpayPaymentId,
  };
  await post(
    "payment-attempt",
    { ...notice, reportToken: randomUUID() },
    400,
    "",
  );
  await post("payment-attempt", notice, 200, "");
  await post("payment-attempt", { ...notice, dismissed: true }, 200, "");
  const data = await report();
  assert.equal(data.rows.length, 4);
  assert.equal(data.open.filter((r) => r.payment === "Failed").length, 2);
  assert.equal(data.open.filter((r) => r.payment === "Cancelled").length, 1);
  assert.ok(!data.open.some((r) => r.orderId === delayed.razorpayOrderId));
  assert.ok(data.rows.some((r) => r.payment === "Zero payable"));
  assert.ok(data.rows.some((r) => r.source === "Direct"));
  const row = data.rows.find((r) => r.paymentId === paid.razorpayPaymentId);
  assert.equal(row.total, 1768.82);
  assert.equal(row.source, "Wahano Franchise");
  assert.equal(row.wallet, 300);
  assert.deepEqual(row.coins, { credit: 14, redeem: 300 });
  assert.equal(row.activation, "Awaiting confirmation");
  const path = "/admin/purchases/" + row.id + "/retry";
  await request(path, "POST", {}, old, 403);
  await request(path, "POST", {}, adminCookie, 409);
  await Application.updateOne(
    { _id: row.id },
    { $set: { "lawyered.status": "failed" } },
  );
  const before = await Ledger.countDocuments();
  env.LAWYERED_BASE_URL = "https://mock.invalid";
  env.LAWYERED_CLIENT_ID = "mock";
  env.LAWYERED_CLIENT_SECRET = "mock";
  let calls = 0;
  globalThis.fetch = async (url, opts) => {
    if (String(url).startsWith("http://127.0.0.1:")) return native(url, opts);
    if (url.endsWith("/auth/token"))
      return Response.json({
        status: "success",
        data: { accessToken: "mock" },
      });
    assert.ok(url.endsWith("/subscribers"));
    calls++;
    return Response.json({
      status: "success",
      data: {
        userId: 145,
        planId: JSON.parse(opts.body).planId,
        hasSubscription: true,
        activatedAt: new Date(Date.now() - 5000).toISOString(),
        expiresAt: new Date(Date.now() + 86400000).toISOString(),
      },
    });
  };
  assert.equal((await request(path, "POST", {}, adminCookie)).result, "synced");
  await request(path, "POST", {}, adminCookie, 409);
  assert.equal(calls, 1);
  assert.equal(
    (await report()).rows.find((a) => a.id === row.id).activation,
    "Active",
  );
  assert.equal(await Ledger.countDocuments(), before);
  assert.equal(await Payment.countDocuments(), 4);

  await Application.updateOne(
    { _id: row.id },
    { $set: { expiresAt: new Date(Date.now() - 1000) } },
  );
  assert.equal(
    (await report()).rows.find((a) => a.id === row.id).activation,
    "Expired",
  );
  env.IMAGEKIT_PRIVATE_KEY = "private_mock";
  let uploads = 0;
  globalThis.fetch = async (url, opts) => {
    if (String(url).startsWith("http://127.0.0.1:")) return native(url, opts);
    assert.ok(String(url).includes("imagekit.io"));
    if (opts.method === "DELETE") return new Response(null, { status: 204 });
    uploads++;
    return Response.json({
      fileId: "demo" + uploads,
      url: "https://mock.invalid/file" + uploads + ".pdf",
    });
  };
  const docPath = "/admin/driver-registrations/" + row.id + "/document";
  for (const n of [1, 2]) {
    const form = new FormData();
    form.append(
      "document",
      new Blob(["%PDF-1.4"], { type: "application/pdf" }),
      "plan" + n + ".pdf",
    );
    const response = await native(
      "http://127.0.0.1:" + server.address().port + docPath,
      { method: "POST", headers: { cookie: adminCookie }, body: form },
    );
    assert.equal(response.status, n === 1 ? 201 : 200, await response.text());
    assert.equal(
      (await report()).rows.find((a) => a.id === row.id).document,
      "plan" + n + ".pdf",
    );
  }
  const adminFile = (await request(docPath, "GET", undefined, adminCookie))
    .document;
  assert.equal(adminFile.url, "https://mock.invalid/file2.pdf");
  assert.equal(
    (await request("/driver/documents", "GET", undefined, old)).documents[0]
      .url,
    adminFile.url,
  );
  globalThis.fetch = mockGateway;
  env.LAWYERED_BASE_URL = "";
  const { default: Service } =
    await import("../server/modules/services/Service.ts");
  const safarId = (await Service.findOne({ code: "SAFAR_SURAKSHA" })).id;
  const reviewId = (await Service.findOne({ code: "REVIEW_RATING" })).id;
  const manage = (url, method, body, status = 200) =>
    request("/admin/coupons" + url, method, body, adminCookie, status);
  const config = {
    owner: "admin",
    code: "promo_1",
    discountAmount: 2200,
    serviceIds: [reviewId],
    maxUses: 2,
    perCustomer: 1,
  };
  const fullOrder = { ...order, couponCode: "promo_1" };
  const validate = (expected = 200) =>
    post(
      "validate-coupon",
      { planId: p.id, code: " Promo_1 ", phone },
      expected,
    );
  await t.test(
    "service restrictions, expiry, status and customer limits",
    async () => {
      await request("/admin/coupons", "POST", config, old, 403);
      await manage("", "POST", { ...config, serviceIds: [] }, 400);
      await manage("", "POST", { ...config, perCustomer: 3 }, 400);
      const saved = (await manage("", "POST", config, 201)).coupon;
      const path = "/" + saved._id;
      await manage("", "POST", { ...config, code: "PROMO_1" }, 409);
      await validate(400);
      await post("payment-order", fullOrder, 400);
      await manage(path, "PUT", {
        ...config,
        serviceIds: [safarId],
        expiresOn: "2020-01-01",
      });
      await validate(400);
      await manage(path, "PUT", {
        ...config,
        allServices: true,
        expiresOn: null,
        status: "inactive",
      });
      await validate(400);
      await manage(path + "/status", "PATCH", { status: "active" });
      assert.equal((await validate()).coupon.discountAmount, 1999);
      await post("", { ...fullOrder, freeKey: randomUUID() }, 201);
      await validate(400);
      await post("", fullOrder, 400);
      const summary = (await manage(path, "GET")).coupon;
      assert.equal(summary.uses, 1);
      assert.equal(summary.totalEarned, 0);
      assert.equal(summary.totalDiscount, 1999);
    },
  );
  await t.test(
    "a single last redemption is reserved atomically, released after dismissal and counted once",
    async () => {
      const agent = await User.create({
        role: "on_role_agent",
        name: "Test Agent",
        email: "internal@example.test",
        phone: "9000000098",
        password,
      });
      const settings = {
        owner: "agent",
        agentId: agent.id,
        code: "AGENT101",
        discountAmount: 75.25,
        serviceIds: [safarId],
        maxUses: 1,
      };
      const saved = (await manage("", "POST", settings, 201)).coupon;
      const body = { ...order, couponCode: settings.code };
      await User.updateOne({ _id: agent._id }, { blockedAt: new Date() });
      await post("payment-order", body, 400);
      await User.updateOne({ _id: agent._id }, { $unset: { blockedAt: 1 } });
      const submit = () =>
        native(
          "http://127.0.0.1:" + server.address().port + "/orders/payment-order",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          },
        );
      const race = await Promise.all([submit(), submit()]);
      assert.deepEqual(race.map((r) => r.status).sort(), [200, 400]);
      const winner = await race.find((r) => r.ok).json();
      await post("payment-attempt", {
        orderId: winner.payment.orderId,
        reportToken: winner.reportToken,
        dismissed: true,
      });
      const chosen = await post("payment-order", body);
      const verified = {
        ...sign(chosen, "captured"),
        ...body,
        useWallet: false,
      };
      await post("verify-payment", verified, 201);
      await post("verify-payment", verified);
      await post("payment-order", body, 400);
      const updated = await manage("/" + saved._id, "PUT", {
        ...settings,
        code: "NEWCODE",
        discountAmount: 50,
      });
      assert.equal(updated.coupon.uses, 1);
      assert.equal(updated.coupon.totalEarned, 100);
      const usage = (
        await request("/admin/coupon-usage", "GET", undefined, adminCookie)
      ).coupons.find((x) => x._id === saved._id);
      assert.equal(usage.drivers[0].code, "AGENT101");
      assert.equal(usage.totalDiscount, 75.25);
      assert.equal(usage.totalCommission, 100);
    },
  );

  await t.test(
    "legacy coupons remain Safar-only and unlimited checkout retries do not duplicate free sales",
    async () => {
      const { findUsableCoupon } =
        await import("../server/modules/coupons/couponService.ts");
      await assert.rejects(findUsableCoupon("AGR771", "REVIEW_RATING"));
      const data = {
        owner: "admin",
        code: "ALLFREE",
        discountAmount: 1999,
        allServices: true,
        serviceIds: [],
        expiresOn: null,
        maxUses: null,
        perCustomer: null,
      };
      const created = (await manage("", "POST", data, 201)).coupon;
      assert.equal(
        (await findUsableCoupon(data.code, "REVIEW_RATING")).coupon.id,
        created._id,
      );
      const free = { ...order, couponCode: data.code, freeKey: randomUUID() };
      await post("", free, 201);
      await post("", free, 400);
      assert.equal((await manage("/" + created._id, "GET")).coupon.uses, 1);
    },
  );
});
