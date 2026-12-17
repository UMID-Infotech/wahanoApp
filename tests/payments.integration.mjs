import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("admin payment reporting, linked orders, access and IST boundaries", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  const db = "payments_test_" + randomUUID().replaceAll("-", "");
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
  const url = "/admin/payments";
  const get = (path = "", expected = 200) =>
    request(url + path, "GET", undefined, adminCookie, expected);
  await request(url, "GET", undefined, old, 403);
  await User.create({
    name: "Desk",
    email: "desk@example.test",
    password,
    role: "sub_admin",
    reviewPermissions: ["reviews"],
  });
  const staff = await request("/auth/login", "POST", {
    email: "desk@example.test",
    password,
  });
  await request(url, "GET", undefined, staff.cookie, 403);
  const { Payment } = await import("../server/modules/finance/models.ts");
  const { Checkout } = await import("../server/modules/finance/wallet.ts");
  const { default: Application } =
    await import("../server/modules/safar-suraksha/SafarSurakshaApplication.ts");
  const driver = (await User.findOne({ email }))._id,
    oid = () => new mongoose.Types.ObjectId();
  const createdAt = new Date("2026-12-15T18:30:00Z");
  const application = oid();
  const base = {
    createdAt,
    source: "direct",
    driver,
    amountPaise: 12345,
    pricePaise: 13345,
    discountPaise: 500,
    walletPaise: 500,
    taxPaise: 0,
    commissionPaise: 0,
  };
  await Payment.collection.insertMany([
    {
      ...base,
      application,
      status: "successful",
      orderId: "order_a",
      paymentId: "pay_a",
      verifiedAt: createdAt,
    },
    {
      ...base,
      subscription: oid(),
      status: "free",
      orderId: "free_1",
      amountPaise: 0,
      discountPaise: 12845,
    },
    {
      ...base,
      subscription: oid(),
      status: "successful",
      orderId: "missing_evidence",
      paymentId: "pay_x",
    },
    { ...base, subscription: oid(), status: "pending", orderId: "waiting" },
  ]);
  const snapshot = {
    driver: { name: "Test Driver", phone },
    plan: { name: "Plan" },
    user: driver,
    status: "confirmed",
    totalAmount: 123.45,
    createdAt,
    payment: {
      paidAt: createdAt,
      amount: 123.45,
      paymentId: "pay_a",
      orderId: "order_a",
    },
  };
  await Application.collection.insertMany([
    { ...snapshot, _id: application, applicationNumber: "A" },
    {
      ...snapshot,
      applicationNumber: "B",
      createdAt: new Date(+createdAt - 1),
      payment: { ...snapshot.payment, paymentId: "legacy", orderId: "old" },
    },
  ]);
  await Checkout.collection.insertMany(
    ["dismissed", "failed", "unverified"].map((outcome, i) => ({
      driver,
      createdAt,
      total: 100,
      discount: 0,
      gst: 0,
      outcome,
      state: "cancelled",
      orderId: "attempt" + i,
      reportToken: "never-share",
    })),
  );
  const all = await get();
  assert.equal(all.total, 8);
  assert.equal(all.collected, 24690);
  assert.equal(JSON.stringify(all).includes("never-share"), false);
  assert.deepEqual(all.counts, {
    successful: 2,
    free: 1,
    failed: 1,
    cancelled: 1,
    pending: 1,
    unverified: 2,
  });
  assert.equal(
    (await get("/summary?from=2026-12-16&to=2026-12-16")).collected,
    12345,
  );
  assert.equal((await get("?service=REVIEW_RATING")).total, 3);
  assert.equal((await get("/customer/" + driver)).total, 8);
  assert.equal((await get("/customer/" + actor.id)).total, 0);
  const hit = await get("?q=PAY_A");
  assert.equal(hit.total, 1);
  assert.equal((await get("/" + hit.rows[0].id)).wallet, 500);
  await get("?from=2026-02-31", 400);
  await get("?status=other", 400);
  await get("/bad", 404);
  assert.equal(await Payment.countDocuments(), 4);
});
