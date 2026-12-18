// Run with a local MongoDB and node --import tsx --test tests/access.integration.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("staff creation, explicit permissions, revocation and role-bound sign-in", async (t) => {
  process.env.JWT_SECRET = randomUUID();
  const db = "staff_test_" + randomUUID().replaceAll("-", "");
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

  const create = "/admin/sub-admins",
    input = {
      name: "Staff One",
      role: "sub_admin",
      status: "active",
      password,
      email: "staff@example.test",
      reviewPermissions: [
        "drivers",
        "salesSummary",
        "services",
        "registrations",
      ],
    };
  for (const invalid of [
    { role: "admin" },
    { reviewPermissions: ["users"] },
    { reviewPermissions: ["editServices"] },
    { reviewPermissions: ["approveRegistrations"] },
  ])
    await request(create, "POST", { ...input, ...invalid }, adminCookie, 400);
  const created = await request(create, "POST", input, adminCookie, 201);
  assert.equal(created.user.password, undefined);
  await request(create, "POST", input, adminCookie, 409);
  const signIn = async () =>
    (
      await request("/auth/login", "POST", {
        email: input.email,
        password,
        portal: "admin",
      })
    ).cookie;
  const cookie = await signIn();
  for (const path of [
    "staff/drivers",
    "staff/salesSummary",
    "services",
    "registrations",
  ])
    await request("/admin/" + path, "GET", undefined, cookie);
  for (const path of [
    "staff/agents",
    "staff/franchises",
    "staff/commissions",
    "users",
    "business",
    "payments",
    "access/history",
  ])
    await request("/admin/" + path, "GET", undefined, cookie, 403);
  await request(create, "POST", input, cookie, 403);
  await request("/admin/services", "POST", {}, cookie, 403);
  await request("/admin/registrations/" + actor.id, "PATCH", {}, cookie, 403);
  await request(
    "/admin/users/" + created.user._id,
    "PUT",
    { ...input, password: "", reviewPermissions: [] },
    adminCookie,
  );
  await request("/admin/staff/drivers", "GET", undefined, cookie, 401);
  await request("/admin/staff/drivers", "GET", undefined, await signIn(), 403);
  await request(
    "/auth/login-mobile",
    "POST",
    { phone, password, role: "on_role_agent" },
    "",
    401,
  );
  await request("/auth/login-mobile", "POST", {
    phone,
    password,
    role: "driver",
  });
  await request(
    "/auth/login",
    "POST",
    { email, password, portal: "admin" },
    "",
    401,
  );
});
