// Run with a local MongoDB and node --import tsx --test tests/partners.integration.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("callback ownership, latest comments and targeted notifications", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  const db = "enquiries_test_" + randomUUID().replaceAll("-", "");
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
  const { default: signup } =
    await import("../server/modules/enquiries/enquiryRoutes.ts");
  const { default: panel } =
    await import("../server/modules/agents/agentPanelRoutes.ts");
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/admin", admin)
    .use("/signup", signup)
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
  const { default: E } =
    await import("../server/modules/enquiries/CallbackEnquiry.ts");
  const { Email, Activity } =
    await import("../server/modules/operations/models.ts");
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
  const adminUser = await create(1, "admin"),
    agent = await create(2, "on_role_agent"),
    a = await create(3),
    b = await create(4),
    inactive = await create(5, "off_role_agent", "inactive"),
    blocked = await create(6);
  await User.updateOne({ _id: blocked.id }, { blockedAt: new Date() });
  const list = async (u) =>
    request(
      (u === adminUser ? "/admin" : "/panel") + "/enquiries",
      "GET",
      undefined,
      u.cookie,
    );
  const assign = async (
    ids,
    franchiseId,
    expected = 200,
    cookie = adminUser.cookie,
  ) =>
    request(
      "/admin/enquiries/assignment",
      "PATCH",
      { ids, franchiseId },
      cookie,
      expected,
    );
  await request("/panel/enquiries", "GET", undefined, "", 401);
  for (let i = 0; i < 2; i++)
    await request(
      "/signup",
      "POST",
      { name: "Public visitor", phone: "9000000010" },
      "",
      201,
    );
  assert.equal(
    await Email.countDocuments({ event: "admin.enquiry.created" }),
    1,
  );
  const one = (await list(adminUser)).enquiries[0]._id;
  const legacy = await E.create({
    name: "Legacy customer",
    phone: "9000000011",
    status: "connected",
    followUps: ["older", "last"].map((remark) => ({
      status: "connected",
      remark,
      calledBy: agent.id,
      calledByName: "Agent",
      calledByRole: "on_role_agent",
    })),
  });
  const ids = [one, String(legacy._id)];
  assert.equal((await list(agent)).enquiries.length, 2);
  assert.equal((await list(a)).enquiries.length, 0);
  for (const id of [agent.id, inactive.id, blocked.id])
    await assign(ids, id, 400);
  await assign(ids, a.id, 403, agent.cookie);
  assert.equal((await assign(ids, a.id)).changed, 2);
  assert.equal((await assign(ids, a.id)).changed, 0);
  const data = await list(a);
  assert.equal(data.enquiries.length, 2);
  assert.equal(data.enquiries.find((e) => e._id === ids[1]).comment, "last");
  assert.equal(JSON.stringify(await list(adminUser)).includes("older"), false);
  const edit = (u, id, status, remark, expected = 201, updatedAt) =>
    request(
      (u === adminUser ? "/admin" : "/panel") +
        "/enquiries/" +
        id +
        "/follow-ups",
      "POST",
      { status, remark, role: "admin", assignedFranchise: b.id, updatedAt },
      u.cookie,
      expected,
    );
  await edit(a, one, "connected", " ", 400);
  await edit(a, one, "busy", "x".repeat(1001), 400);
  await edit(a, ids[1], "busy", "");
  assert.equal(
    (await list(adminUser)).enquiries.find((e) => e._id === ids[1]).comment,
    "",
  );
  assert.equal((await E.findById(ids[1])).followUps.length, 2);
  const revision = (await edit(agent, one, "connected", "private")).enquiry
    .updatedAt;
  await edit(adminUser, one, "not_connected", "latest");
  await edit(a, one, "busy", "old draft", 409, revision);
  assert.equal((await E.findById(one)).comment, "latest");
  await assign([one], b.id);
  assert.equal((await list(a)).enquiries.length, 1);
  await edit(a, one, "connected", "tamper", 404);
  await edit(b, one, "call_back_later", "");
  await assign([one], null);
  await edit(b, one, "busy", "", 404);
  assert.equal((await list(b)).enquiries.length, 0);
  for (const u of [a, b])
    for (const event of ["assigned", "removed"])
      assert.equal(
        await Email.countDocuments({
          event: "partner.enquiry." + event,
          recipient: u.email,
        }),
        1,
      );
  assert.equal(
    await Activity.countDocuments({
      module: "enquiries",
      emailPending: { $exists: true },
    }),
    0,
  );
  assert.ok(
    !JSON.stringify(await Activity.find({ module: "enquiries" })).includes(
      "latest",
    ),
  );
});
