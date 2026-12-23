import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  createOtp,
  demoEnabled,
  eligibleDriver,
} from "../server/modules/auth/demoOtp.ts";

const phone = "6000000000";
test("only local demo is eligible", () => {
  const uri = "mongodb://127.0.0.1:27017/wahano_demo";
  assert.ok(demoEnabled(true, false, uri));
  assert.ok(!demoEnabled(false, false, uri));
  assert.ok(!demoEnabled(true, true, uri));
  assert.ok(!demoEnabled(true, false, "mongodb://remote/wahano"));
});
test("cooldown, binding, resend invalidation, expiry, replay and attempts", async () => {
  let time = 0,
    code;
  const otp = createOtp(
    (c) => (code = c),
    () => time,
  );
  const send = () => otp.issue(phone, "ip");
  const one = await send();
  assert.equal(await otp.issue("invalid", "ip"), null);
  assert.equal(otp.consume("6000000001", one.challenge, code), false);
  time = 29999;
  assert.equal(await send(), false);
  time++;
  const two = await send();
  assert.equal(otp.consume(phone, one.challenge, code), false);
  assert.ok(otp.consume(phone, two.challenge, code));
  assert.ok(!otp.consume(phone, two.challenge, code));
  time += 30000;
  const three = await send();
  assert.ok(!otp.consume(phone, three.challenge, "wrong"));
  assert.ok(!otp.consume(phone, three.challenge, "bad"));
  time += 30000;
  const four = await send();
  time += 300000;
  assert.ok(!otp.consume(phone, four.challenge, code));
  assert.ok(await send());
  time += 30000;
  assert.equal(await send(), false);
});
test("reject other roles and blocked, inactive or unapproved drivers", () => {
  for (const overrides of [
    { role: "admin" },
    { role: "on_role_agent" },
    { blockedAt: new Date() },
    { status: "inactive" },
    { registration: "pending" },
    { registration: "rejected" },
  ])
    assert.ok(
      !eligibleDriver({ role: "driver", status: "active", ...overrides }),
    );
});
test("mock DB: verify before creation, session issued, reuse driver and respect restrictions", async (t) => {
  process.env.NODE_ENV = "development";
  process.env.JWT_SECRET = randomUUID();
  process.argv.push("--demo", "--local");
  const { requestDriverOtp, verifyDriverOtp, logout } =
    await import("../server/modules/auth/authController.ts");
  const { default: User } = await import("../server/modules/users/User.ts");
  const { Restriction } =
    await import("../server/modules/operations/models.ts");
  let blocked = false,
    rows = [],
    code;
  t.mock.method(Restriction, "exists", async () => blocked);
  t.mock.method(User, "find", ({ phone: pattern }) => ({
    select: () => ({
      limit: async () => rows.filter((r) => pattern.test(r.phone)),
    }),
  }));
  t.mock.method(User, "create", async (fields) => {
    const row = new User(fields);
    await row.validate();
    row.save = async () => row;
    rows.push(row);
    return row;
  });
  t.mock.method(console, "log", (line) => {
    code = line.split(" ").at(-1);
  });
  const res = {
    set() {},
    status(n) {
      this.n = n;
      return this;
    },
    json(data) {
      this.data = data;
    },
    clearCookie(name) {
      this.cleared = name;
    },
    cookie(name, token, options) {
      this.token = token;
      this.options = options;
      this.name = name;
    },
  };
  const req = { body: { phone }, ip: "local" };
  await requestDriverOtp(req, res);
  assert.equal(rows.length, 0);
  assert.match(code, /^\d{4}$/);
  assert.equal(res.data.code, undefined);
  req.body.challenge = res.data.challenge;
  req.body.code = code;
  await verifyDriverOtp(req, res);
  assert.equal(res.name, "token");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].role, "driver");
  const { default: jwt } = await import("jsonwebtoken");
  const { env } = await import("../server/config/env.ts");
  const payload = jwt.verify(res.token, env.JWT_SECRET);
  assert.equal(payload.exp - payload.iat, 30 * 86400);
  assert.equal(res.options.maxAge, 30 * 86400000);
  await logout(req, res);
  assert.equal(res.cleared, "token");
  await verifyDriverOtp(req, res);
  assert.equal(res.n, 401);
  req.body.phone = "6000000001";
  rows[0].phone = "+91 60000 00001";
  await requestDriverOtp(req, res);
  req.body.challenge = res.data.challenge;
  req.body.code = code;
  res.name = null;
  await verifyDriverOtp(req, res);
  assert.equal(res.name, "token");
  assert.equal(rows.length, 1);
  blocked = true;
  await requestDriverOtp(req, res);
  assert.equal(res.n, 403);
  assert.match(res.data.message, /blacklisted/);
  blocked = false;
  rows[0].blockedAt = new Date();
  code = null;
  await requestDriverOtp(req, res);
  assert.equal(res.n, 403);
  assert.equal(code, null);
  rows[0].blockedAt = undefined;
  req.body.phone = "6000000002";
  await requestDriverOtp(req, res);
  req.body.challenge = res.data.challenge;
  req.body.code = code;
  blocked = true;
  res.name = null;
  await verifyDriverOtp(req, res);
  assert.equal(res.n, 403);
  assert.match(res.data.message, /blacklisted/);
  assert.equal(res.name, null);
  assert.equal(rows.length, 1);
});

test("five wrong codes across resends lock the number even on a different IP", async () => {
  let time = 0,
    code;
  const otp = createOtp(
    (c) => (code = c),
    () => time,
  );
  const first = await otp.issue(phone, "a");
  for (let i = 0; i < 4; i++)
    assert.equal(otp.consume(phone, first.challenge, "bad"), false);
  time = 30000;
  const next = await otp.issue(phone, "b");
  assert.ok(next.challenge);
  assert.equal(otp.consume(phone, next.challenge, "bad"), false);
  assert.equal(otp.consume(phone, next.challenge, code), false);
  time = 60000;
  assert.equal(await otp.issue(phone, "c"), false);
  time = 630001;
  assert.ok((await otp.issue(phone, "c")).challenge);
});
