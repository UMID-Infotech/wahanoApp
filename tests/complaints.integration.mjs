import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("complaint lifecycle, history, concurrency and staff access", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  const db = "complaints_test_" + randomUUID().replaceAll("-", "");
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
  const { default: driverRoutes } =
    await import("../server/modules/drivers/driverRoutes.ts");
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/admin", admin)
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
  const { Complaint, Notification, Activity } =
    await import("../server/modules/operations/models.ts");
  const { default: Service } =
    await import("../server/modules/services/Service.ts");
  const root = "/admin/complaints";
  const make = async (name, role, reviewPermissions = []) => {
    const email = name + "@example.test";
    const person = await User.create({
      email,
      name,
      role,
      password,
      reviewPermissions,
    });
    const result = await request("/auth/login", "POST", { email, password });
    return { id: person._id, cookie: result.cookie };
  };
  const owner = await make("Owner", "admin"),
    read = await make("Reader", "sub_admin", ["complaints"]),
    manage = await make("Manager", "sub_admin", [
      "complaints",
      "manageComplaints",
    ]),
    blocked = await make("Other", "sub_admin", ["finance"]);
  const driver = await User.create({
    name: "Sample Driver",
    role: "driver",
    email: "customer@example.test",
    phone: "9000000001",
    password,
  });
  const service = await Service.create({
    name: "Safar",
    code: "SAFAR_SURAKSHA",
    slug: "safar",
  });
  const base = {
    driver: driver._id,
    service: service._id,
    description: "Need support [A]",
    status: "Open",
  };
  const row = await Complaint.create({
    ...base,
    history: [{ status: "Open", by: driver._id, at: new Date() }],
  });
  const before = new Date("2026-01-01T18:29:59Z");
  const legacy = await Complaint.collection.insertOne({
    ...base,
    status: "under_review",
    createdAt: before,
  });
  await Complaint.collection.insertOne({
    ...base,
    status: "unknown_stage",
    driver: new mongoose.Types.ObjectId(),
    createdAt: new Date(+before + 1000),
  });
  const path = root + "/" + row.id;
  const get = (suffix = "", actor = owner, code = 200) =>
    request(root + suffix, "GET", undefined, actor.cookie, code);
  const update = (version, status, remarks = "", actor = manage, code = 200) =>
    request(
      path + "/status",
      "PATCH",
      { version, status, remarks },
      actor.cookie,
      code,
    );
  await t.test(
    "search, IST boundaries, aliases, driver history and restrictions",
    async () => {
      await get("", blocked, 403);
      await get("/summary", blocked, 403);
      await get("/" + row.id, blocked, 403);
      await update(0, "Under Review", "", read, 403);
      assert.equal((await get("/summary", read)).total, 3);
      assert.equal((await get("?q=sample")).matched, 2);
      assert.equal((await get("?q=9000000001")).matched, 2);
      assert.equal((await get("?q=CMP-" + row.id)).matched, 1);
      assert.equal((await get("?q=%5BA%5D")).matched, 3);
      assert.equal((await get("/driver/" + driver.id, read)).total, 2);
      assert.equal(
        (await get("?from=2026-01-01&to=2026-01-01&service=" + service.id))
          .counts["Under Review"],
        1,
      );
      assert.equal((await get("?status=Unmapped")).matched, 1);
      await get("?from=2026-02-30", read, 400);
      await get("/driver/invalid", read, 403);
      await get("/driver/invalid", owner, 400);
      await request(
        root + "/" + legacy.insertedId + "/status",
        "PATCH",
        { version: 0, status: "In Progress" },
        owner.cookie,
      );
      assert.equal(
        (await Complaint.findById(legacy.insertedId)).history.length,
        1,
      );
    },
  );
  await t.test(
    "simultaneous writes preserve one transition, one activity and one notification",
    async () => {
      await update(0, "Closed", "", owner, 409);
      const send = () =>
        fetch("http://127.0.0.1:" + server.address().port + path + "/status", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            cookie: manage.cookie,
          },
          body: JSON.stringify({
            version: 0,
            status: "Under Review",
            remarks: "Staff-only detail",
          }),
        });
      const results = await Promise.all([send(), send()]);
      assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
      assert.equal(
        await Activity.countDocuments({
          subjectId: row._id,
          module: "complaints",
          actor: manage.id,
        }),
        1,
      );
      const notes = await Notification.find({ complaint: row._id });
      assert.equal(notes.length, 1);
      assert.ok(notes[0].user.equals(driver._id));
      assert.ok(!notes[0].body.includes("Staff-only"));
      await update(0, "In Progress", "", owner, 409);
    },
  );
  await t.test(
    "resolution, reopening, closure and immutable prior remarks",
    async () => {
      await update(1, "In Progress");
      await update(2, "Resolved", "   ", manage, 400);
      await update(2, "Resolved", "First fix");
      await update(3, "In Progress", "Still pending");
      await update(4, "Resolved", "Second fix");
      await update(5, "Closed", "Confirmed", owner);
      await update(6, "In Progress", "", owner, 409);
      const detail = await get("/" + row.id, read);
      assert.equal(detail.resolution, "Second fix");
      assert.equal(detail.history.length, 7);
      assert.equal(detail.history[3].remarks, "First fix");
      assert.equal(detail.history[6].by, "Owner");
      assert.deepEqual(detail.next, []);
      assert.equal(
        await Notification.countDocuments({ complaint: row._id }),
        6,
      );
    },
  );
  await t.test(
    "driver catalogue, submission, privacy and resolution timeline",
    async () => {
      const url = "/driver/complaints";
      await request(url, "GET", undefined, "", 401);
      await request(url, "GET", undefined, owner.cookie, 403);
      const login = async (phone) =>
        (await request("/auth/login-mobile", "POST", { phone, password }))
          .cookie;
      const session = await login(driver.phone);
      const list = () => request(url, "GET", undefined, session);
      const active = await Service.create({
        name: "Active support",
        code: "TEST_ACTIVE",
        slug: "test-active",
        isActive: true,
      });
      const upcoming = await Service.create({
        name: "Future",
        code: "TEST_FUTURE",
        slug: "test-future",
        comingSoon: true,
      });
      const data = await list();
      assert.equal(data.phone, driver.phone);
      assert.equal(data.name, driver.name);
      assert.equal(data.rows.length, 2);
      const closed = data.rows.find((r) => r.id === "CMP-" + row.id);
      assert.equal(closed.resolution, "Second fix");
      assert.equal(closed.history.length, 7);
      assert.ok(closed.created && closed.updated && closed.history[0].at);
      assert.ok(!JSON.stringify(data).includes("Staff-only"));
      assert.deepEqual(Object.keys(closed.history[1]).sort(), ["at", "status"]);
      for (const [svc, state] of [
        [service, "Inactive"],
        [active, "Active"],
        [upcoming, "Coming Soon"],
      ]) {
        assert.equal(data.services.find((o) => o.id === svc.id).state, state);
        const { id } = await request(
          url,
          "POST",
          {
            driver: owner.id,
            service: svc.id,
            comment: "  Help  ",
            status: "Closed",
          },
          session,
          201,
        );
        const item = (await list()).rows.find((r) => r.id === id);
        assert.equal(item.comment, "Help");
        assert.equal(item.status, "Open");
        assert.equal(item.service, svc.name);
        const saved = await get("/" + id.slice(4));
        assert.equal(saved.driver, String(driver._id));
      }
      for (const body of [
        { service: service.id, comment: "  " },
        { service: service.id, comment: "a".repeat(2001) },
        { service: String(new mongoose.Types.ObjectId()), comment: "test" },
      ])
        await request(url, "POST", body, session, 400);
      const other = await User.create({
        name: "Other Driver",
        role: "driver",
        email: "another@example.test",
        phone: "9000000002",
        password,
      });
      assert.deepEqual(
        (await request(url, "GET", undefined, await login(other.phone))).rows,
        [],
      );
    },
  );
});
