import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import express from "express";
import nodemailer from "nodemailer";

test("email policy, outbox, claim, deduplication and bounded retry", async (t) => {
  process.env.JWT_SECRET = randomUUID();
  process.argv.push("--demo");
  const db = "notification_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db, {
    serverSelectionTimeoutMS: 3000,
  });
  t.after(async () => {
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const { Activity, Email } =
    await import("../server/modules/operations/models.ts");
  const { readSettings, settings } =
    await import("../server/modules/notifications/settings.ts");
  const { dispatch, flushActivity } =
    await import("../server/modules/notifications/worker.ts");
  const { processOne } =
    await import("../server/modules/notifications/email.ts");
  const { recordChanges } =
    await import("../server/modules/operations/accessRoutes.ts");
  const vars = {
    WAHANO_EMAIL_ENABLED: "true",
    SMTP_HOST: "smtp.example.test",
    SMTP_USER: "admin",
    SMTP_PASSWORD: "secret",
    SMTP_FROM: "admin@example.test",
    WAHANO_ADMIN_EMAILS: "a@example.test,A@example.test,b@example.test",
  };
  assert.equal(readSettings(vars, true, true).mode, "simulate");
  assert.equal(readSettings(vars, false, false).mode, "disabled");
  assert.equal(readSettings({}, false, true).mode, "disabled");
  assert.equal(readSettings(vars, false, true).recipients.length, 2);
  const app = express();
  app.use((req, res, next) => {
    req.user = {
      _id: new mongoose.Types.ObjectId(),
      email: "actor@example.test",
    };
    next();
  }, recordChanges);
  app.post("/services", (_req, res) => res.status(201).json({ success: true }));
  app.post("/agents", (_req, res) => res.status(400).json({ success: false }));
  const server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  t.after(() => server.close());
  for (const path of ["services", "agents"])
    await fetch("http://127.0.0.1:" + server.address().port + "/" + path, {
      method: "POST",
    });
  assert.equal(await Activity.countDocuments({ emailPending: "simulate" }), 1);
  await Activity.create({
    actor: new mongoose.Types.ObjectId(),
    module: "users",
    action: "create",
    at: new Date(),
  });
  await Promise.all([flushActivity(settings), flushActivity(settings)]);
  assert.equal(await Email.countDocuments(), 1);
  await processOne(settings);
  assert.equal(await Email.countDocuments({ status: "simulated" }), 1);
  const event = {
    event: "test.created",
    key: "record-1",
    title: "Title\r\nExample",
    summary: "Demo <tag>",
    at: new Date(),
  };
  const out = [];
  const transport = nodemailer.createTransport({
    streamTransport: true,
    buffer: true,
  });
  const channel = {
    mode: "smtp",
    recipients: ["ops@example.test"],
    async deliver(message) {
      out.push(message);
      const result = await transport.sendMail({
        ...message,
        from: "sender@example.test",
      });
      assert(result.message.length > 0);
    },
  };
  await Promise.all([dispatch(event, channel), dispatch(event, channel)]);
  await Promise.all([processOne(channel), processOne(channel)]);
  assert.equal(out.length, 1);
  assert.match(out[0].html, /&lt;tag&gt;/);
  assert.doesNotMatch(out[0].subject, /\r|\n/);
  await dispatch(event, channel);
  assert.equal(await processOne(channel), false);
  assert.equal(await Email.countDocuments({ status: "sent" }), 1);
  const down = {
    ...channel,
    async deliver() {
      throw Object.assign(Error("private SMTP data"), { responseCode: 451 });
    },
  };
  await dispatch({ ...event, key: "retry" }, down);
  let now = Date.now() + 100;
  for (let i = 0; i < 5; i++) {
    assert(await processOne(down, new Date(now)));
    assert.equal(await processOne(down, new Date(now + 500)), false);
    now += 60000 * 2 ** i;
  }
  const failed = await Email.findOne({ status: "failed" }).lean();
  assert.equal(failed.attempts, 5);
  assert.equal(failed.history.length, 5);
  assert(!JSON.stringify(failed).includes("private SMTP data"));
  await dispatch({ ...event, key: "recover" }, down);
  await processOne(down);
  await processOne(channel, new Date(Date.now() + 61000));
  assert.equal(out.length, 2);
  await dispatch({ ...event, key: "lost" }, channel);
  await Email.updateOne(
    { status: "queued" },
    { $set: { status: "sending", leaseUntil: new Date(0) } },
  );
  assert.equal(await processOne(channel), false);
  assert.equal(
    await Email.countDocuments({ errorCode: "DELIVERY_UNKNOWN" }),
    1,
  );
});
