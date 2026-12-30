import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import express from "express";
import cookieParser from "cookie-parser";
test("Company settings explicit initialization, authorization, save, public projection and notification recipients", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  process.env.WAHANO_ADMIN_EMAILS = "old@example.test";
  const db = "company_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db, {
    serverSelectionTimeoutMS: 3000,
  });
  t.after(async () => {
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const { default: admin } =
    await import("../server/modules/admin/adminRoutes.ts");
  const { default: auth } =
    await import("../server/modules/auth/authRoutes.ts");
  const { default: User } = await import("../server/modules/users/User.ts");
  const { publicCompany, readCompany, adminRecipients } =
    await import("../server/modules/company/settings.ts");
  const { enqueueEmail, processOne } =
    await import("../server/modules/notifications/email.ts");
  const { Email } = await import("../server/modules/operations/models.ts");
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/admin", admin)
    .get("/public", publicCompany)
    .listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  t.after(() => server.close());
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
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify(body),
      },
    );
    const result = await res.json().catch(() => ({}));
    assert.equal(res.status, expected, JSON.stringify(result));
    return { ...result, cookie: res.headers.get("set-cookie")?.split(";")[0] };
  }
  const password = randomUUID();
  await User.create({
    name: "Owner",
    email: "owner@example.test",
    password,
    role: "admin",
  });
  await User.create({
    name: "Staff",
    email: "staff@example.test",
    password,
    role: "sub_admin",
    reviewPermissions: ["reviews"],
  });
  const owner = (
    await request("/auth/login", "POST", {
      email: "owner@example.test",
      password,
    })
  ).cookie;
  const staff = (
    await request("/auth/login", "POST", {
      email: "staff@example.test",
      password,
    })
  ).cookie;
  await request("/admin/company-settings", "GET", undefined, "", 401);
  await request("/admin/company-settings", "GET", undefined, staff, 403);
  const col = mongoose.connection.db.collection("wahanoAPP");
  await col.insertOne({ _id: "old-record", untouched: true });
  assert.equal(await readCompany(), null);
  await request("/admin/company-settings", "GET", undefined, owner, 409);
  assert.equal((await col.findOne({ _id: "old-record" })).untouched, true);
  await col.deleteOne({ _id: "old-record" });
  const missing = await request(
    "/admin/company-settings",
    "GET",
    undefined,
    owner,
  );
  assert.equal(missing.company, null);
  assert.equal(await col.countDocuments(), 0);
  assert.equal((await request("/public")).company, null);
  const initial = (
    await request(
      "/admin/company-settings",
      "PUT",
      {
        version: -1,
        brandName: "Test Company",
        companyName: "Example Test Company",
        websiteUrl: "https://example.test",
        callingNumber: "+919001000001",
        whatsappNumber: "+919001000002",
        grievanceNumber: "+919001000003",
        supportEmail: "support@example.test",
        address: "Example address",
        cin: "",
        logoUrl: "https://ik.imagekit.io/wahano/test.png",
      },
      owner,
    )
  ).company;
  assert.deepEqual(initial.adminEmails, ["old@example.test"]);
  assert.equal(await col.countDocuments(), 1);
  const { adminEmails, ...editable } = initial;
  const data = {
    ...editable,
    brandName: "Example Brand",
    callingNumber: "9999999999",
    whatsappNumber: "+918888888888",
  };
  await request(
    "/admin/company-settings",
    "PUT",
    { ...data, logoUrl: "https://example.test/logo.png" },
    owner,
    400,
  );
  await request("/admin/company-settings", "PUT", data, staff, 403);
  const tampered = await request(
    "/admin/company-settings",
    "PUT",
    { ...data, adminEmails: ["new@example.test"] },
    owner,
    400,
  );
  assert.match(tampered.message, /read-only/);
  assert.deepEqual((await readCompany()).adminEmails, adminEmails);
  assert.equal((await readCompany()).version, 0);
  const saved = (await request("/admin/company-settings", "PUT", data, owner))
    .company;
  assert.equal(saved.version, 1);
  assert.deepEqual(saved.adminEmails, adminEmails);
  assert.equal(saved.callingNumber, "+919999999999");
  assert.equal((await readCompany()).brandName, "Example Brand");
  await request("/admin/company-settings", "PUT", data, owner, 409);
  const publicData = (await request("/public")).company;
  assert.equal(publicData.brandName, "Example Brand");
  assert.equal(publicData.whatsappNumber, "+918888888888");
  assert.equal(publicData.adminEmails, undefined);
  assert.equal(publicData.updatedBy, undefined);
  assert.deepEqual(await adminRecipients(["old@example.test"]), [
    "old@example.test",
  ]);
  const delivered = [];
  const channel = {
    mode: "smtp",
    recipients: ["old@example.test"],
    deliver: async (message) => delivered.push(message),
  };
  await enqueueEmail(
    {
      event: "admin.test",
      key: "1",
      title: "Test",
      summary: "No real mail",
      at: new Date(),
    },
    channel,
  );
  assert.equal(
    (await Email.findOne({ event: "admin.test" })).recipient,
    "old@example.test",
  );
  await processOne(channel);
  assert.equal(delivered[0].to, "old@example.test");
  assert.match(delivered[0].subject, /Example Brand/);
  assert.equal((await readCompany()).version, 1);
});
