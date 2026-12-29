import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("private driver notification inbox", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  const db = "inbox_test_" + randomUUID().replaceAll("-", "");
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
  const { default: User } = await import("../server/modules/users/User.ts");
  const { default: driverRoutes } =
    await import("../server/modules/drivers/driverRoutes.ts");
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/driver", driverRoutes)
    .listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const password = randomUUID();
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
  const { Notification } =
    await import("../server/modules/operations/models.ts");
  const make = async (phone) =>
    User.create({
      phone,
      role: "driver",
      name: "Example Driver",
      email: phone + "@example.test",
      password,
    });
  const a = await make("9000000001"),
    b = await make("9000000002");
  const { cookie } = await request("/auth/login-mobile", "POST", {
    phone: a.phone,
    password,
  });
  const root = "/driver/notifications";
  const get = (suffix = "", code = 200) =>
    request(root + suffix, "GET", undefined, cookie, code);
  const post = (suffix, code = 200) =>
    request(root + suffix, "POST", {}, cookie, code);
  await request(root, "GET", undefined, "", 401);
  assert.deepEqual((await get()).rows, []);
  const createdAt = new Date();
  const [payment, complaint, other] = await Notification.insertMany([
    {
      user: a._id,
      body: "Request",
      event: "payment_request",
      request: new mongoose.Types.ObjectId(),
      createdAt,
    },
    {
      user: a._id,
      body: "Updated",
      event: "complaint_status",
      complaint: new mongoose.Types.ObjectId(),
      createdAt,
    },
    { user: b._id, body: "Other", event: "complaint_status", createdAt },
  ]);
  await t.test("stable pages and driver-only unread totals", async () => {
    const first = await get("?limit=1");
    assert.equal(first.unreadCount, 2);
    assert.equal(first.nextCursor, first.rows[0].id);
    const second = await get("?limit=1&cursor=" + first.nextCursor);
    assert.equal(second.nextCursor, null);
    const rows = [...first.rows, ...second.rows];
    assert.deepEqual(
      rows.map((r) => r.id).sort(),
      [payment.id, complaint.id].sort(),
    );
    assert.equal(
      rows.find((r) => r.id === payment.id).requestId,
      String(payment.request),
    );
    assert.equal(
      rows.find((r) => r.id === complaint.id).complaintId,
      String(complaint.complaint),
    );
    assert.ok(rows.every((r) => r.readAt === null && !("user" in r)));
    for (const query of [
      "?limit=0",
      "?limit=51",
      "?cursor=bad",
      "?cursor=" + other.id,
    ])
      await get(query, 400);
  });
  await t.test(
    "single read preserves the first timestamp and enforces ownership",
    async () => {
      await post("/" + other.id + "/read", 404);
      await post("/bad/read", 400);
      const url = "/" + payment.id + "/read";
      const first = await post(url);
      assert.ok(first.readAt);
      assert.equal(first.unreadCount, 1);
      assert.equal((await post(url)).readAt, first.readAt);
      assert.equal((await get("/unread-count")).unreadCount, 1);
    },
  );
  await t.test(
    "mark all affects only this driver's remaining unread records",
    async () => {
      const all = await post("/read-all");
      assert.equal(all.updated, 1);
      assert.equal(all.unreadCount, 0);
      assert.equal((await post("/read-all")).updated, 0);
      assert.ok((await get()).rows.every((r) => r.readAt));
      assert.equal((await Notification.findById(other.id)).readAt, undefined);
    },
  );
});
