// Run with a local MongoDB and node --import tsx --test tests/access.integration.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("admin access, session revocation, restrictions and history", async (t) => {
  process.env.JWT_SECRET = randomUUID();
  const db = "access_test_" + randomUUID().replaceAll("-", "");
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
  const { default: agents } =
    await import("../server/modules/agents/agentRoutes.ts");
  const { default: orders } =
    await import("../server/modules/safar-suraksha/safarSurakshaApplicationRoutes.ts");
  const { default: User } = await import("../server/modules/users/User.ts");
  const { canUseOtp } =
    await import("../server/modules/operations/accessPolicy.ts");
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/admin", admin)
    .use("/agents", agents)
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
  const users = "/admin/access/users/",
    numbers = "/admin/access/numbers",
    history = "/admin/access/history";
  const block = { blocked: true, reason: "testing" };
  await request(history, "GET", undefined, old, 403);
  await request(users + actor.id, "PATCH", block, adminCookie, 403);
  await request(users + user.id, "PATCH", block, adminCookie);
  await request("/auth/me", "GET", undefined, old, 401);
  await request("/auth/login", "POST", { email, password }, "", 403);
  await request(users + user.id, "PATCH", { blocked: false }, adminCookie);
  await request("/auth/me", "GET", undefined, old, 401);
  const fresh = await login();
  await request(
    numbers,
    "PUT",
    { ...block, phone: "+91 " + phone },
    adminCookie,
  );
  assert.equal(await canUseOtp(phone), false);
  await request("/auth/me", "GET", undefined, fresh, 401);
  await request(
    "/orders/payment-order",
    "POST",
    {
      termsAcceptance,
      driver: {
        firstName: "Test",
        lastName: "Driver",
        email,
        phone,
        businessName: "Demo",
        businessType: "individual",
      },
    },
    "",
    400,
  ).then((r) => assert.match(r.message, /blocked/));
  await request(
    "/agents/register",
    "POST",
    {
      name: "New Agent",
      email: "testagent@example.test",
      phone,
      password,
      message: "Registration test request",
    },
    "",
    400,
  ).then((r) => assert.match(r.message, /blocked/));
  await request(
    numbers,
    "PUT",
    { phone, blocked: false, reason: "restored" },
    adminCookie,
  );
  assert.equal(await canUseOtp(phone), true);
  await request("/auth/me", "GET", undefined, fresh, 401);
  await request("/auth/login", "POST", { email, password: "wrong" }, "", 401);
  await request("/auth/logout", "POST", {}, await login());
  const logs = await request(
    history + "?kind=login",
    "GET",
    undefined,
    adminCookie,
  );
  for (const key of ["success", "logout", "failed", "blocked"])
    assert(
      logs.rows.some((r) => r.result === key),
      key,
    );
  const actions = await request(
    history + "?kind=activity",
    "GET",
    undefined,
    adminCookie,
  );
  assert.equal(actions.total, 4);
  const event = actions.rows.find((r) => r.action === "block");
  assert.equal(event.before.status, "active");
  assert.equal(event.after.status, "suspended");
  assert(!JSON.stringify([logs, actions]).includes(password));
});
