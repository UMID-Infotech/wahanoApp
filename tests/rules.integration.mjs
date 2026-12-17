// Run with a local MongoDB and node --import tsx --test tests/rules.integration.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("versioned settings, admin access, trial grants and paid referrals", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  const db = "rules_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db, {
    serverSelectionTimeoutMS: 3000,
  });
  t.after(async () => {
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const { default: auth } =
    await import("../server/modules/auth/authRoutes.ts");
  const { default: admin } =
    await import("../server/modules/admin/adminRoutes.ts");
  const { default: User } = await import("../server/modules/users/User.ts");
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/admin", admin)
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
  const user = await User.create({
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
  const { baseline, activeRules, safar } =
    await import("../server/modules/rules/rules.ts");
  const { ensureServices } =
    await import("../server/modules/services/Service.ts");
  const { priceReferral, partnerSales } =
    await import("../server/modules/agents/agentCommission.ts");
  const { default: Application } =
    await import("../server/modules/safar-suraksha/SafarSurakshaApplication.ts");
  const { Payment } = await import("../server/modules/finance/models.ts");
  const { Trial } = await import("../server/modules/reviews/models.ts");
  await Promise.all([
    baseline(),
    ensureServices(),
    Trial.init(),
    Application.init(),
  ]);
  const url = "/admin/business-rules";
  await request(url, "GET", undefined, old, 403);
  const { defaults, version } = await request(
    url,
    "GET",
    undefined,
    adminCookie,
  );
  const rate = {
    scope: "commission",
    values: { ...defaults.commission, aboveTargetPaise: 35000 },
    serviceCode: safar,
    version,
    timing: "now",
  };
  await request(url, "PUT", rate, old, 403);
  await request(
    url,
    "PUT",
    { ...rate, values: { ...rate.values, target: 0 } },
    adminCookie,
    400,
  );
  await request(url, "PUT", rate, adminCookie);
  await request(url, "PUT", rate, adminCookie, 409);
  assert.equal(
    (await activeRules("commission", "REVIEW_RATING")).values.aboveTargetPaise,
    0,
  );
  const at = new Date(),
    partner = new mongoose.Types.ObjectId(),
    role = "off_role_agent";
  const makeSale = () => ({
    applicationNumber: randomUUID(),
    createdAt: at,
    status: "confirmed",
    totalAmount: 1000,
    payment: {
      provider: "razorpay",
      amount: 1000,
      paidAt: at,
      orderId: randomUUID(),
      paymentId: randomUUID(),
    },
    coupon: { agent: partner, commissionAmount: 77, discountAmount: 77 },
  });
  const failed = makeSale();
  failed._id = new mongoose.Types.ObjectId();
  await Payment.collection.insertOne({
    application: failed._id,
    status: "failed",
    orderId: failed.payment.orderId,
    paymentId: failed.payment.paymentId,
    amountPaise: 100000,
    commissionPaise: 30000,
  });
  await Application.collection.insertMany([
    ...Array.from({ length: 100 }, makeSale),
    failed,
    { ...makeSale(), payment: null, totalAmount: 0 },
    { ...makeSale(), status: "pending" },
    { ...makeSale(), totalAmount: 200 },
  ]);
  const snapshot = await priceReferral(partner, role, at);
  assert.equal(snapshot.commissionOrdinal, 101);
  assert.equal(snapshot.commissionAmount, 350);
  assert.equal(
    (await priceReferral(new mongoose.Types.ObjectId(), role, at))
      .commissionOrdinal,
    1,
  );
  assert.equal(
    (await priceReferral(partner, role, nextMonth(at))).commissionOrdinal,
    1,
  );
  const sale = { ...makeSale(), ...snapshot };
  sale.coupon.commissionAmount = snapshot.commissionAmount;
  await Application.collection.insertOne(sale);
  await assert.rejects(
    Application.collection.insertOne({
      ...sale,
      _id: new mongoose.Types.ObjectId(),
      applicationNumber: randomUUID(),
    }),
    { code: 11000 },
  );
  await request(
    url,
    "PUT",
    { ...rate, version: version + 1, values: defaults.commission },
    adminCookie,
  );
  const sales = await partnerSales([{ _id: partner, role }]);
  assert.equal(sales.length, 101);
  assert.equal(
    sales.find((s) => s.commissionOrdinal === 101).commission.amount,
    350,
  );
  assert.equal(sales.filter((s) => s.commission.amount === 200).length, 100);
  await request(
    url,
    "PUT",
    {
      scope: "wallet",
      version: version + 2,
      serviceCode: "",
      values: { ...defaults.wallet, coins: 2 },
      timing: "next",
    },
    adminCookie,
  );
  assert.equal((await activeRules("wallet")).values.coins, 1);
  assert.equal(
    (await activeRules("wallet", "", nextMonth(at))).values.coins,
    2,
  );
  const grant = { driver: user.id, allocated: 5, requestKey: randomUUID() };
  await request(url + "/trials", "POST", grant, adminCookie, 201);
  await request(url + "/trials", "POST", grant, adminCookie, 409);
  const data = await request(url, "GET", undefined, adminCookie);
  assert.equal(data.grants.length, 1);
  assert.equal(data.history[0].previous.coins, 1);
  assert.equal(data.history[0].by._id, actor.id);
  const serviceCode = "REVIEW_RATING";
  const reviewRate = {
    ...rate,
    serviceCode,
    version: data.version,
    values: {
      agentPaise: 2500,
      franchisePaise: 4000,
      aboveTargetPaise: 5500,
      target: 20,
    },
    timing: "next",
  };
  await request(url, "PUT", reviewRate, old, 403);
  await request(url, "PUT", reviewRate, adminCookie);
  const current = await activeRules("commission", serviceCode);
  assert.equal(current.version, 0);
  assert.equal(commission(current.values, false, 1), 0);
  assert.equal(commission(current.values, true, 101), 0);
  const scheduled = await activeRules(
    "commission",
    serviceCode,
    nextMonth(new Date()),
  );
  assert.equal(commission(scheduled.values, false, 21), 2500);
  assert.equal(commission(scheduled.values, true, 20), 4000);
  assert.equal(commission(scheduled.values, true, 21), 5500);
  assert.equal(
    (await activeRules("commission", safar, nextMonth(new Date()))).values
      .aboveTargetPaise,
    30000,
  );
  await request(
    url,
    "PUT",
    {
      ...reviewRate,
      version: data.version + 1,
      timing: "now",
      values: defaults.commission,
    },
    adminCookie,
  );
  assert.deepEqual(
    (await activeRules("commission", serviceCode)).values,
    defaults.commission,
  );
  assert.deepEqual(
    (await activeRules("commission", serviceCode, nextMonth(new Date())))
      .values,
    reviewRate.values,
  );
});
import {
  commission,
  defaults as policy,
  walletQuote,
  nextMonth,
  addMonthsIST,
} from "../server/modules/rules/policy.ts";
test("franchise threshold, flat agents and IST calendar", () => {
  for (const i of [99, 100, 101]) {
    assert.equal(
      commission(policy.commission, true, i),
      i <= 100 ? 20000 : 30000,
    );
    assert.equal(commission(policy.commission, false, i), 10000);
  }
  assert.equal(
    nextMonth(new Date("2026-12-31T18:29:59Z")).toISOString(),
    "2026-12-31T18:30:00.000Z",
  );
  assert.equal(
    addMonthsIST(new Date("2026-01-31T02:00:00Z"), 1).toISOString(),
    "2026-02-28T02:00:00.000Z",
  );
});
test("wallet earns on discounted net after redemption and unlocks per purchase", () => {
  for (const day of [1, 4]) {
    const q = walletQuote(
      policy.wallet,
      199900,
      20000,
      100,
      new Date(Date.UTC(2026, 0, day)),
    );
    assert.equal(q.credit, 16);
    assert.equal(q.spent, 100);
    assert.equal(q.expires, null);
    assert.equal(+q.unlock, Date.UTC(2026, 6, day));
  }
  assert.equal(walletQuote(policy.wallet, 10000, 0, 100, new Date()).credit, 0);
  assert.throws(() => walletQuote(policy.wallet, 100, 101, 0, new Date()));
});
