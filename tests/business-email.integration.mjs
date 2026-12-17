import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
test("service alerts isolate recipients, deduplicate purchases and use confirmed expiry windows", async (t) => {
  process.env.JWT_SECRET = randomUUID();
  process.argv.push("--demo");
  process.env.NODE_ENV = "test";
  const db = "alerts_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db, {
    serverSelectionTimeoutMS: 3000,
  });
  t.after(async () => {
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const { Email } = await import("../server/modules/operations/models.ts");
  const { purchase } =
    await import("../server/modules/notifications/business.ts");
  const { renewalAlerts } =
    await import("../server/modules/notifications/renewals.ts");
  const { Subscription } = await import("../server/modules/reviews/models.ts");
  const { default: App } =
    await import("../server/modules/safar-suraksha/SafarSurakshaApplication.ts");
  const channel = { mode: "simulate", recipients: ["alerts@example.test"] };
  const buy = () =>
    purchase("A", { name: "Driver plan" }, 50000, 5000, true, channel);
  await Promise.all([buy(), buy()]);
  await purchase("B", {}, 0, 100, false, channel);
  await purchase("C", {}, 500, 0, false, channel);
  assert.equal(await Email.countDocuments(), 4);
  assert.equal(
    await Email.countDocuments({ event: "admin.payment.verified" }),
    1,
  );
  assert.equal(
    await Email.countDocuments({
      event: "admin.commission.earned",
      title: /Driver plan/,
    }),
    1,
  );
  const now = new Date("2026-12-01T12:00:00Z");
  const days = (n) => new Date(+now + n * 86400000);
  await Subscription.collection.insertMany(
    [1, 31, -1 / 2].map((n) => ({
      status: "active",
      startsAt: days(-5),
      endsAt: days(n),
    })),
  );
  await App.collection.insertMany(
    [true, false].map((flag) => ({
      applicationNumber: String(flag),
      status: "confirmed",
      lawyered: { hasSubscription: flag },
      expiresAt: days(30),
    })),
  );
  await renewalAlerts(channel, now);
  await renewalAlerts(channel, now);
  assert.equal(
    await Email.countDocuments({ event: "admin.subscription.renewal" }),
    2,
  );
  assert.equal(
    await Email.countDocuments({ event: "admin.subscription.expired" }),
    1,
  );
  assert.deepEqual(await Email.distinct("recipient"), channel.recipients);

  const { Complaint } = await import("../server/modules/operations/models.ts");
  const { default: Service } =
    await import("../server/modules/services/Service.ts");
  const { requestBadge } = await import("../server/modules/drivers/badges.ts");
  const service = await Service.create({
    name: "Driver verification",
    code: "VERIFY",
    slug: "verify",
    badgeRequests: true,
    isActive: true,
    mobileVisible: true,
  });
  const driver = new mongoose.Types.ObjectId();
  const complaint = await Complaint.create({
    driver,
    service: service._id,
    description: "Private complaint details",
    status: "Open",
  });
  complaint.description = "Internal notes";
  await complaint.save();
  const req = { user: { _id: driver }, body: { serviceId: service.id } };
  const res = {
    status() {
      return this;
    },
    json(data) {
      assert.equal(data.state, "pending");
    },
  };
  await requestBadge(req, res);
  await requestBadge(req, res);
  for (const event of ["admin.badge.requested", "admin.complaint.created"]) {
    const records = await Email.find({ event }).lean();
    assert.equal(records.length, 1);
    assert.equal(records[0].recipient, "admin@example.test");
    assert.match(records[0].title, /Driver verification/);
    assert.doesNotMatch(records[0].summary, /Private complaint|Internal notes/);
  }
});
