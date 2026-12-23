import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  createDemoOtp,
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
test("cooldown, binding, resend invalidation, expiry, replay and attempts", () => {
  let time = 0,
    code;
  const otp = createDemoOtp(
    (c) => (code = c),
    () => time,
  );
  const send = () => otp.issue(phone, "ip");
  const one = send();
  assert.equal(otp.issue("invalid", "ip"), null);
  assert.equal(otp.consume("6000000001", one.challenge, code), false);
  time = 29999;
  assert.equal(send(), false);
  time++;
  const two = send();
  assert.equal(otp.consume(phone, one.challenge, code), false);
  assert.ok(otp.consume(phone, two.challenge, code));
  assert.ok(!otp.consume(phone, two.challenge, code));
  time += 30000;
  const three = send();
  for (let i = 0; i < 5; i++)
    assert.ok(!otp.consume(phone, three.challenge, "wrong"));
  assert.ok(!otp.consume(phone, three.challenge, code));
  time += 30000;
  const four = send();
  time += 300000;
  assert.ok(!otp.consume(phone, four.challenge, code));
  assert.ok(send());
  time += 30000;
  assert.equal(send(), false);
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
  const { requestDriverOtp, verifyDriverOtp } =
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
    cookie(name) {
      this.name = name;
    },
  };
  const req = { body: { phone }, ip: "local" };
  await requestDriverOtp(req, res);
  assert.equal(rows.length, 0);
  assert.match(code, /^\d{6}$/);
  assert.equal(res.data.code, undefined);
  req.body.challenge = res.data.challenge;
  req.body.code = code;
  await verifyDriverOtp(req, res);
  assert.equal(res.name, "token");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].role, "driver");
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
  assert.equal(res.n, 400);
});
