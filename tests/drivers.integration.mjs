import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("driver verification, private media, eligibility and suspension", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  const db = "driver_test_" + randomUUID().replaceAll("-", "");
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
  const { default: panel } =
    await import("../server/modules/drivers/driverRoutes.ts");
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/admin", admin)
    .use("/panel", panel)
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
  async function create(i, role = "off_role_agent", status = "active") {
    const email = "owner" + i + "@example.test";
    const u = await User.create({
      email,
      name: "Owner " + i,
      password,
      phone: "900000000" + i,
      role,
      status,
    });
    const cookie =
      status === "active"
        ? (await request("/auth/login", "POST", { email, password })).cookie
        : "";
    return { cookie, id: String(u._id), email };
  }
  const owner = await create(1, "driver"),
    other = await create(2, "driver"),
    staff = await create(3, "admin"),
    agent = await create(4);
  const root = "/admin/driver-directory",
    path = root + "/" + owner.id,
    self = "/panel/verification";
  const read = (url, c = staff.cookie, status = 200) =>
    request(url, "GET", undefined, c, status);
  const change = (body, expect = 200) =>
    request(path + "/decision", "POST", body, staff.cookie, expect);
  const base = "http://127.0.0.1:" + server.address().port;
  const raw = (url, cookie, headers = {}) =>
    fetch(base + url, { headers: { cookie, ...headers } });
  await read(root, agent.cookie, 403);
  await read(path, owner.cookie, 403);
  assert.equal((await read(root)).drivers.length, 2);
  assert.equal((await read(self, owner.cookie)).verification, "not_submitted");
  await t.test(
    "manual badge and service requests stay independent of profile approval",
    async () => {
      const { default: Service } =
        await import("../server/modules/services/Service.ts");
      const { DriverBadge } =
        await import("../server/modules/drivers/badgeModel.ts");
      await DriverBadge.init();
      const service = await Service.create({
        code: "DRIVER_VERIFICATION",
        name: "Driver Verification",
        slug: "driver-verification",
        isActive: true,
        badgeRequests: true,
      });
      const endpoint = self + "/badge";
      const submit = (code = 201) =>
        request(
          endpoint,
          "POST",
          { serviceId: service.id, driver: other.id },
          owner.cookie,
          code,
        );
      const decide = (state, revision, code = 200) =>
        request(
          path + "/badge",
          "PATCH",
          { state, revision },
          staff.cookie,
          code,
        );
      await request(
        path + "/badge",
        "PATCH",
        { state: "verified", revision: 0 },
        owner.cookie,
        403,
      );
      await request(
        endpoint,
        "POST",
        { serviceId: other.id },
        owner.cookie,
        409,
      );
      await submit();
      await submit(200);
      assert.equal((await read(path)).badgeHistory.length, 1);
      assert.equal((await read(endpoint, other.cookie)).state, "none");
      await decide("rejected", 1);
      await submit();
      await decide("verified", 3);
      await decide("removed", 3, 409);
      await submit(409);
      const profile = await read(self, owner.cookie);
      assert.equal(profile.badge, "verified");
      assert.equal(profile.reviewEligible, false);
      assert.equal(profile.badgeHistory, undefined);
      assert.equal(profile.verification, "not_submitted");
      assert.equal(
        (await read(root)).drivers.find((d) => d.id === owner.id).badge,
        "verified",
      );
      await decide("removed", 4);
      assert.equal((await read(endpoint, owner.cookie)).state, "removed");
      assert.equal((await read(path)).badgeHistory.length, 5);
      await request(
        root + "/" + other.id + "/badge",
        "PATCH",
        { state: "verified", revision: 0 },
        staff.cookie,
      );
      assert.equal((await read(endpoint, other.cookie)).state, "verified");
      await Service.updateOne({ _id: service.id }, { mobileVisible: false });
      await submit(409);
      await request(
        "/admin/services/" + service.id,
        "DELETE",
        undefined,
        staff.cookie,
        409,
      );
    },
  );
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64",
  );
  async function send(cookie, revision = "", bad = false) {
    const form = new FormData();
    for (const [key, value] of Object.entries({
      licence: "UP123456789",
      registration: "UP16DM4567",
      validUntil: "2099-12-31",
      make: "City",
      category: "Sedan",
      revision,
    }))
      form.append(key, value);
    for (const slot of ["front", "rear", "left", "right"])
      form.append(
        slot,
        new Blob([bad ? "not an image" : png], { type: "image/png" }),
        "a.png",
      );
    const response = await fetch(base + self, {
      method: "POST",
      headers: { cookie },
      body: form,
    });
    return response.status;
  }
  assert.equal(await send(owner.cookie, "", true), 400);
  assert.equal(await send(owner.cookie), 201);
  assert.equal(await send(other.cookie), 409);
  assert.equal(await send(owner.cookie), 409);
  const pending = await read(path);
  assert.equal(pending.verification, "pending");
  assert.equal(pending.licence, "UP123456789");
  assert.equal((await raw(self + "/media/front", other.cookie)).status, 404);
  assert.equal((await raw(path + "/media/front", agent.cookie)).status, 403);
  const image = await raw(path + "/media/front", staff.cookie);
  assert.deepEqual(Buffer.from(await image.arrayBuffer()), png);
  assert.equal(
    (await raw(self + "/media/front", owner.cookie, { Range: "bytes=0-10" }))
      .status,
    206,
  );
  const reject = {
    method: "phone",
    decision: "rejected",
    revision: pending.revision,
  };
  await change(reject, 400);
  await change({ ...reject, remarks: "Replace photo" });
  const rejected = await read(self, owner.cookie);
  assert.equal(rejected.remarks, "Replace photo");
  assert.equal(await send(owner.cookie, pending.revision), 409);
  assert.equal(await send(owner.cookie, rejected.revision), 201);
  const again = await read(path);
  assert.equal(again.verification, "resubmitted");
  await change({ ...reject, remarks: "Stale" }, 409);
  const { Trial, Subscription } =
    await import("../server/modules/reviews/models.ts");
  await Trial.create({
    driver: owner.id,
    kind: "default",
    allocated: 1,
    used: 0,
    rules: new mongoose.Types.ObjectId(),
  });
  await read(self + "/review-access", owner.cookie, 403);
  const approve = {
    method: "video",
    decision: "approved",
    revision: again.revision,
  };
  await change(approve);
  await change(approve, 409);
  assert.equal((await read(path)).history.length, 2);
  assert.equal(
    (await read(self + "/review-access", owner.cookie)).access,
    "trial",
  );
  await Trial.updateOne({ driver: owner.id }, { used: 1 });
  await read(self + "/review-access", owner.cookie, 403);
  const plan = new mongoose.Types.ObjectId();
  await Subscription.create({
    driver: owner.id,
    plan,
    startsAt: new Date(Date.now() - 1000),
    endsAt: new Date(Date.now() + 86400000),
    status: "active",
    discountPercent: 0,
  });
  assert.equal(
    (await read(self + "/review-access", owner.cookie)).access,
    "subscription",
  );
  assert.equal((await read(path)).subscriptions.length, 1);
  assert.equal(
    (await read(root)).drivers.some((u) => u.licence),
    false,
  );
  await request(
    path + "/status",
    "PATCH",
    { active: false },
    agent.cookie,
    403,
  );
  await request(path + "/status", "PATCH", { active: false }, staff.cookie);
  await read(self, owner.cookie, 401);
  await request(path + "/status", "PATCH", { active: true }, staff.cookie);
  await read(self, owner.cookie, 401);
  await User.updateOne(
    { _id: owner.id },
    { blockedAt: new Date(), status: "inactive" },
  );
  await request(path + "/status", "PATCH", { active: true }, staff.cookie, 409);
});
