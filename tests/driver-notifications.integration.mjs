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
  await t.test(
    "business events replay safely, respect review delay and preserve read state",
    async () => {
      const { projectEvents } =
        await import("../server/modules/notifications/driverEvents.ts");
      const { Review, Trial, Subscription } =
        await import("../server/modules/reviews/models.ts");
      const { Wallet, Ledger, Payment } =
        await import("../server/modules/finance/models.ts");
      const { DriverBadge } =
        await import("../server/modules/drivers/badgeModel.ts");
      const { Complaint } =
        await import("../server/modules/operations/models.ts");
      const { default: Application } =
        await import("../server/modules/safar-suraksha/SafarSurakshaApplication.ts");
      const now = new Date(),
        from = new Date(+now - 10000),
        later = new Date(+now + 3600000);
      const driver = b._id;
      const timestamp = { createdAt: now, updatedAt: now };
      const oid = () => new mongoose.Types.ObjectId();
      await Complaint.collection.insertOne({ driver, ...timestamp });
      await Payment.collection.insertMany(
        ["successful", "failed"].map((status) => ({
          driver,
          status,
          orderId: randomUUID(),
          verifiedAt: now,
          amountPaise: 100,
          ...timestamp,
        })),
      );
      await Trial.collection.insertOne({
        driver,
        allocated: 1,
        used: 1,
        ...timestamp,
      });
      await Review.collection.insertMany(
        [false, true].map((flagged, i) => ({
          driver,
          ride: oid(),
          status: "verified",
          flagged,
          visibleAt: later,
          dayIST: "test",
          dailySlot: i,
          ...timestamp,
        })),
      );
      await DriverBadge.collection.insertOne({
        driver,
        revision: 1,
        state: "verified",
        ...timestamp,
      });
      await Subscription.collection.insertOne({
        driver,
        status: "active",
        startsAt: now,
        endsAt: later,
        previous: oid(),
        ...timestamp,
      });
      await Application.collection.insertOne({
        user: driver,
        activatedAt: now,
        status: "confirmed",
        applicationNumber: randomUUID(),
        ...timestamp,
      });
      const { insertedId: wallet } = await Wallet.collection.insertOne({
        driver,
        ...timestamp,
      });
      await Ledger.collection.insertMany(
        ["credit", "redeem"].map((kind) => ({
          wallet,
          kind,
          coins: 4,
          batch: oid(),
          payment: oid(),
          ...timestamp,
        })),
      );
      const events = async () =>
        Notification.find({
          user: driver,
          event: { $ne: "complaint_status" },
        }).lean();
      await projectEvents(from, now);
      const actual = await events();
      assert.deepEqual(
        actual.map((r) => r.event).sort(),
        [
          "complaint_created",
          "payment_successful",
          "payment_failed",
          "trial_exhausted",
          "subscription_renewed",
          "expiry_reminder",
          "service_activated",
          "verification_update",
          "wallet_credit",
          "wallet_debit",
        ].sort(),
      );
      await Notification.updateOne(
        { _id: actual[0]._id },
        { $set: { readAt: now } },
      );
      await projectEvents(from, now);
      assert.equal((await events()).length, actual.length);
      assert.equal(+(await Notification.findById(actual[0]._id)).readAt, +now);
      await projectEvents(from, later);
      assert.equal(
        (await events()).filter((r) => r.event === "review_published").length,
        1,
      );
    },
  );
  await t.test(
    "device delivery is gated, grouped and removed on logout",
    async () => {
      const { PushDevice, deliverPush } =
        await import("../server/modules/notifications/driverPush.ts");
      const { createHash } = await import("node:crypto");
      assert.equal((await get("/device")).enabled, false);
      await request(
        root + "/device",
        "POST",
        { token: "ExpoPushToken[synthetic]" },
        cookie,
        503,
      );
      const now = new Date();
      const session = createHash("sha256")
        .update(cookie.split("=")[1])
        .digest("hex");
      await PushDevice.create({
        session,
        user: a._id,
        version: 0,
        token: "ExpoPushToken[synthetic]",
        expiresAt: new Date(+now + 60000),
        through: new Date(+now - 10000),
      });
      assert.equal((await get("/device")).registered, true);
      await Notification.create({ user: a._id, body: "Test", event: "test" });
      let sent = 0;
      const transport = async () => {
        sent++;
        return { status: "ok" };
      };
      await deliverPush(new Date(+now + 5000), transport);
      await deliverPush(new Date(+now + 6000), transport);
      assert.equal(sent, 1);
      await request("/auth/logout", "POST", {}, cookie);
      assert.equal(await PushDevice.countDocuments({ user: a._id }), 0);
    },
  );
});
