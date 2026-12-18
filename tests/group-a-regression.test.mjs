import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compileFunction } from "node:vm";
import { createHash } from "node:crypto";
import ts from "typescript";
import { tsImport } from "tsx/esm/api";
import { build } from "vite";

const policy = await tsImport("../server/modules/rules/policy.ts", import.meta.url);
const paths = await tsImport("../apps/web/src/shared/lib/adminPaths.ts", import.meta.url);

test("Admin, legacy login, dashboard and recovery paths round trip", () => {
  for (const suffix of ["login", "dashboard", "forgot-password", "reset-password", "payments"]) {
    const url = "/wahano/admin/" + suffix;
    assert.equal(paths.publicPath(paths.internalPath(url)), url);
  }
  assert.equal(paths.internalPath("/wahano-safar-suraksha/login"), "/login");
  assert.equal(paths.internalPath("/driver/dashboard"), "/driver/dashboard");
});

test("SSR uses the assigned port without leaking it into browser requests", async () => {
  const output = await build({
    configFile: false, publicDir: false, logLevel: "silent",
    build: { write: false, ssr: "apps/web/src/shared/api/api.ts", minify: false },
  });
  const code = [output].flat()[0].output.find(item => item.isEntry).code;
  const previous = process.env.PORT;
  try {
    process.env.PORT = "43219";
    const api = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
    assert.equal(api.API_BASE_URL, "http://127.0.0.1:43219");
  } finally {
    if (previous === undefined) delete process.env.PORT;
    else process.env.PORT = previous;
  }
});

test("commission uses the historical rate and changes only above target", () => {
  const rate = { agentPaise: 37, franchisePaise: 71, aboveTargetPaise: 92, target: 3 };
  assert.deepEqual([policy.commission(rate, false, 4), policy.commission(rate, true, 3),
    policy.commission(rate, true, 4)], [37, 71, 92]);
});

// Load the real quote function with fixture-only model and service boundaries.
// Never import database config or connect to a gateway from this suite.
test("Review discount tie, coupon reservation, wallet before GST and zero total", async () => {
  const source = await readFile("server/modules/reviews/quotes.ts", "utf8");
  let amount = 100, reservations = 0;
  const model = row => ({ findOne: async () => row });
  const modules = {
    "node:crypto": { createHash },
    express: { Router: () => ({ get() {}, put() {} }) },
    mongoose: { isObjectIdOrHexString: () => true },
    "./models.js": { Plan: model({ pricePaise: 100000, gstPercent: 18, costPaise: 40000 }),
      ReviewDiscount: model({ percent: 10 }) },
    "../operations/models.js": { Profile: { exists: async () => true } },
    "../users/User.js": model({ phone: "9000000000" }),
    "../services/Service.js": model({ _id: "review" }),
    "../finance/models.js": { Wallet: model({ _id: "wallet" }),
      Batch: { find: () => ({ sort: async () => [{ _id: "batch", remaining: 50 }] }) } },
    "../finance/wallet.js": { live: () => ({}), locked: () => false },
    "../rules/rules.js": { activeRules: async () => ({ id: "fixture",
      values: { ...policy.defaults.wallet, coinPaise: 100, maxPercent: 100, minCoins: 0, autoRedeem: true } }) },
    "../rules/policy.js": policy,
    "../coupons/couponService.js": { discount: () => amount,
      findUsableCoupon: async () => ({ coupon: { _id: "coupon", code: "FIXTURE" } }) },
    "../coupons/redemptions.js": { reserve: async () => { reservations++; } },
    "../operations/accessPolicy.js": { isRestricted: async () => false },
  };
  const exports = isolate(source, modules);
  const run = () => exports.quote("driver", "plan", "FIXTURE");
  const { summary, snapshot } = await run();
  assert.equal(reservations, 0);
  assert.equal(snapshot.terms.costPaise, 40000);
  assert.deepEqual([summary.couponApplied, summary.reduction, summary.walletPaise, summary.tax, summary.total],
    [false, 10000, 5000, 15300, 100300]);
  amount = 200;
  assert.equal((await run()).summary.total, 88500);
  assert.equal(reservations, 1);
  amount = 1000;
  const free = await run();
  assert.equal(free.summary.total, 0);
  assert.equal(free.snapshot.credit, 0);
});

function isolate(source, modules) {
  const { outputText } = ts.transpileModule(source, { compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true,
  } });
  const exports = {};
  compileFunction(outputText, ["require", "exports"])(name => {
    assert.ok(Object.hasOwn(modules, name), name);
    return modules[name];
  }, exports);
  return exports;
}

test("Admin access rejects missing, stale and blocked sessions and enforces roles", async () => {
  const source = await readFile("server/middleware/authMiddleware.ts", "utf8");
  const user = { role: "admin", status: "active", sessionVersion: 2 };
  const { protect, authorizeRoles } = isolate(source, {
    "../modules/operations/accessPolicy.js": { isRestricted: async () => false },
    jsonwebtoken: { verify: token => ({ userId: "fixture", version: Number(token) }) },
    "../config/env.js": { env: {} },
    "../constants/roles.js": { USER_STATUS: { ACTIVE: "active" } },
    "../modules/users/User.js": { findById: () => ({ select: async () => user }) },
  });
  async function check(token) {
    let status;
    const req = { cookies: { token } };
    const res = { status(value) { status = value; return this; }, json() {} };
    await protect(req, res, () => authorizeRoles("admin", "sub_admin")(req, res, () => { status = 200; }));
    return status;
  }
  assert.equal(await check(), 401);
  assert.equal(await check("1"), 401);
  assert.equal(await check("2"), 200);
  user.role = "sub_admin";
  assert.equal(await check("2"), 200);
  user.role = "driver";
  assert.equal(await check("2"), 403);
  user.role = "admin";
  user.blockedAt = new Date();
  assert.equal(await check("2"), 401);
});
