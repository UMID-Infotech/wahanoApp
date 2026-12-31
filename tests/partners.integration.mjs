// Run with a local MongoDB and node --import tsx --test tests/partners.integration.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("registration review, partner balances, permissions, withdrawal retries and notifications", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  const db = "partners_test_" + randomUUID().replaceAll("-", "");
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
  const { default: signup } =
    await import("../server/modules/agents/agentRoutes.ts");
  const { default: panel } =
    await import("../server/modules/agents/agentPanelRoutes.ts");
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/admin", admin)
    .use("/signup", signup)
    .use("/panel", panel)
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
  const { default: App } =
    await import("../server/modules/safar-suraksha/SafarSurakshaApplication.ts");
  const { default: Account } =
    await import("../server/modules/agents/AgentAccount.ts");
  const { default: Withdrawal } =
    await import("../server/modules/withdrawals/Withdrawal.ts");
  const { Email } = await import("../server/modules/operations/models.ts");
  const { findUsableCoupon } =
    await import("../server/modules/coupons/couponService.ts");
  const { ensureServices, baseline } = await import("./service-fixtures.mjs");
  await baseline();
  await Promise.all([ensureServices(), Withdrawal.init(), App.init()]);
  const fields = {
    email: "partner@example.test",
    phone: "9990000003",
    name: "Demo Partner",
    message: "Registration request",
    password,
    role: "on_role_agent",
    status: "active",
    city: "Gorakhpur",
    state: "Uttar Pradesh",
  };
  const reg = "/admin/registrations";
  await request("/signup/register", "POST", fields, "", 201);
  const partner = await User.findOne({ email: fields.email });
  assert.equal(partner.status, "inactive");
  assert.equal(partner.role, "off_role_agent");
  const legacy = await User.create({
    ...fields,
    phone: "9990000004",
    email: "legacy@example.test",
    status: "inactive",
  });
  await request(reg, "GET", undefined, old, 403);
  const rows = (await request(reg, "GET", undefined, adminCookie)).rows;
  assert.equal(rows.length, 1);
  assert.equal(rows[0]._id, partner.id);
  await request(
    "/admin/agents/" + partner.id + "/status",
    "PATCH",
    { status: "active" },
    adminCookie,
    404,
  );
  await request(
    "/admin/users/" + partner.id,
    "DELETE",
    undefined,
    adminCookie,
    400,
  );
  const offer = {
    decision: "approved",
    couponCode: "DEMO488",
    discountAmount: 88,
  };
  await request(reg + "/" + partner.id, "PATCH", offer, adminCookie);
  await request(reg + "/" + partner.id, "PATCH", offer, adminCookie, 409);
  assert.equal((await findUsableCoupon("demo488")).coupon.commissionAmount, 88);
  await request(
    "/signup/register",
    "POST",
    { ...fields, email: "second@example.test", phone: "9990000005" },
    "",
    201,
  );
  const second = await User.findOne({ email: "second@example.test" });
  await request(reg + "/" + second.id, "PATCH", offer, adminCookie, 409);
  await request(
    reg + "/" + second.id,
    "PATCH",
    { decision: "rejected" },
    adminCookie,
    400,
  );
  await request(
    reg + "/" + second.id,
    "PATCH",
    { decision: "rejected", reason: "Duplicate request" },
    adminCookie,
  );
  assert.equal((await User.findById(second.id)).registration, "rejected");
  const token = (
    await request("/auth/login", "POST", { email: fields.email, password })
  ).cookie;
  await request("/admin/partner-report", "GET", undefined, token, 403);
  await Account.create({
    agent: partner._id,
    type: "upi",
    upiId: "demo@bank",
    holderName: "Test Partner",
    isActive: true,
  });
  const paid = () => ({
    _id: new mongoose.Types.ObjectId(),
    createdAt: new Date(),
    applicationNumber: randomUUID(),
    plan: { name: "Cover" },
    driver: { name: "Test driver" },
    coupon: { agent: partner._id, commissionAmount: 88 },
    totalAmount: 900,
    status: "confirmed",
    payment: {
      amount: 900,
      provider: "razorpay",
      paymentId: randomUUID(),
      orderId: randomUUID(),
      paidAt: new Date(),
    },
  });
  const one = paid(),
    two = paid(),
    other = paid();
  other.coupon.agent = legacy._id;
  await App.collection.insertMany([one, two, other]);
  const withdraw = (sale, expected) =>
    request(
      "/panel/withdrawals",
      "POST",
      { applicationId: String(sale._id), amount: 99999 },
      token,
      expected,
    );
  await withdraw(other, 404);
  await withdraw(one, 201);
  await withdraw(one, 409);
  const w = await Withdrawal.findOne({ application: one._id });
  assert.equal(w.amount, 200);
  const decide = (id, status, expected, extra = {}) =>
    request(
      "/admin/withdrawals/" + id + "/status",
      "PATCH",
      { attempt: 1, status, ...extra },
      adminCookie,
      expected,
    );
  await decide(w.id, "paid", 409, { transactionId: "REF48" });
  await decide(w.id, "rejected", 400);
  await decide(w.id, "rejected", 200, { reason: "Verify account" });
  assert.equal(
    (await request("/panel/earnings", "GET", undefined, token)).sales.find(
      (s) => s.withdrawal,
    ).withdrawal.reason,
    "Verify account",
  );
  await withdraw(one, 201);
  await decide(w.id, "approved", 409);
  await decide(w.id, "approved", 200, { attempt: 2 });
  await decide(w.id, "paid", 400, { attempt: 2 });
  await decide(w.id, "paid", 200, { attempt: 2, transactionId: "REF48" });
  await decide(w.id, "paid", 409, { attempt: 2, transactionId: "REF49" });
  await withdraw(one, 409);
  await withdraw(two, 201);
  const w2 = await Withdrawal.findOne({ application: two._id });
  await Withdrawal.updateOne({ _id: w2._id }, { $set: { amount: 500 } });
  await decide(w2.id, "approved", 409);
  await Withdrawal.updateOne({ _id: w2._id }, { $set: { amount: 200 } });
  await decide(w2.id, "approved", 200);
  await decide(w2.id, "paid", 409, { transactionId: "ref48" });
  const report = (
    await request(
      "/admin/partner-report?partner=" + partner.id,
      "GET",
      undefined,
      adminCookie,
    )
  ).rows;
  assert.equal(report.length, 2);
  assert.deepEqual(report.map((r) => r.status).sort(), ["approved", "paid"]);
  assert.equal(
    report.find((r) => r.status === "paid").previous[0].reason,
    "Verify account",
  );
  assert.equal(
    await Email.countDocuments({
      recipient: fields.email,
      event: "partner.withdrawal.paid",
      mode: "simulate",
    }),
    1,
  );
  assert.equal(
    await Email.countDocuments({
      recipient: fields.email,
      event: "partner.withdrawal.requested",
    }),
    3,
  );
  await request(
    "/admin/agents/" + partner.id + "/status",
    "PATCH",
    { status: "inactive" },
    adminCookie,
  );
  await assert.rejects(findUsableCoupon("DEMO488"));
  await request(
    "/auth/login",
    "POST",
    { email: fields.email, password },
    "",
    403,
  );
});
