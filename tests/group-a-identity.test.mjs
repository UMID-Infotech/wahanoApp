import assert from "node:assert/strict";
import test from "node:test";
import { tsImport } from "tsx/esm/api";
import { mockDriverOtp } from "../scripts/dev/mock-driver-otp.mjs";
const { resolveDriver } = await tsImport("../server/modules/auth/driverIdentity.ts", import.meta.url);
const phone = "9000000000";

test("mock cannot run in production", () => {
  const old = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = "production";
    assert.throws(() => mockDriverOtp({}), /Local test/);
  } finally {
    if (old === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = old;
  }
});

test("expiry, cooldown, attempts and single use before account lookup", async (t) => {
  const old = process.env.NODE_ENV;
  process.env.NODE_ENV = "test";
  t.after(() => {
    if (old === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = old;
  });
  let now = 0, code, calls = 0;
  const otp = mockDriverOtp({ clock: () => now, deliver: (_, value) => { code = value; } });
  const records = new Map();
  const directory = {
    restricted: async () => false,
    async findOrCreate(key) {
      calls++;
      if (!records.has(key)) records.set(key, { id: "driver1", role: "driver", blocked: false, requiresRecovery: false });
      return records.get(key);
    },
  };
  const login = () => resolveDriver(() => otp.verify(phone, code), directory);
  otp.request(phone);
  assert.throws(() => otp.request(phone), /wait/);
  now = 300000;
  await assert.rejects(login());
  otp.request(phone);
  for (let i = 0; i < 5; i++) assert.equal(await otp.verify(phone, "000000"), null);
  await assert.rejects(login());
  assert.equal(calls, 0);
  now += 300000;
  otp.request(phone);
  const attempts = await Promise.allSettled([login(), login()]);
  assert.equal(attempts.filter(a => a.status === "fulfilled").length, 1);
  assert.equal(calls, 1);
  otp.request(phone);
  assert.equal(await login(), "driver1");
  assert.equal(records.size, 1);
});

test("restricted, blocked, recycled and non-driver accounts cannot proceed", async () => {
  const proof = async () => phone;
  await assert.rejects(resolveDriver(proof, { restricted: async () => true }), /Verification/);
  for (const row of [{ role: "admin" }, { blocked: true }, { requiresRecovery: true }])
    await assert.rejects(resolveDriver(proof, {
      restricted: async () => false,
      findOrCreate: async () => ({ id: "fixture", role: "driver", blocked: false, requiresRecovery: false, ...row }),
    }), /review/);
});
