const test = require("node:test"),
  assert = require("node:assert/strict");
const {
  paymentRoute,
  integration,
  dispatch,
  openOrder,
} = require("../server/modules/finance/paymentController.ts");
const mapping = require("../server/integrations/lawyered/planMapping.ts");
const { coverage, mappedProduct } = mapping;
test("registered workflows reject wrong types and unknown services", () => {
  assert.equal(integration({ code: "SAFAR_SURAKSHA" }), "lawyered");
  assert.equal(
    integration({ code: "SAFAR_SURAKSHA", serviceType: "wahano" }),
    null,
  );
  assert.equal(
    integration({ code: "REVIEW_RATING", serviceType: "wahano" }),
    "subscription",
  );
  assert.equal(
    integration({ code: "BADGE", serviceType: "wahano", badgeRequests: true }),
    "manual_badge",
  );
  assert.equal(
    integration({ code: "CHALLAN", serviceType: "third_party" }),
    null,
  );
});
test("only the owned source runs, including a bill for a Safar customer", () => {
  const handlers = {
    lawyered: () => 1,
    subscription: () => 2,
    request: () => 3,
  };
  assert.equal(dispatch({ application: "a" }, handlers), 1);
  assert.equal(dispatch({ subscription: "s" }, handlers), 2);
  assert.equal(
    dispatch({ request: "r", service: "SAFAR_SURAKSHA" }, handlers),
    3,
  );
  assert.throws(() =>
    dispatch({ request: "r" }, { lawyered: handlers.lawyered }),
  );
  assert.throws(() => paymentRoute({ request: "r", subscription: "s" }));
  assert.throws(() => paymentRoute({ workflow: "lawyered" }));
});
test("gateway amount, workflow and currency are checked", async () => {
  const input = {
    amountInPaise: 125,
    receipt: "fixture",
    notes: { workflow: "spoofed" },
  };
  const source = { subscription: "sub" };
  const good = { id: "mock", amount: 125, currency: "INR" };
  await openOrder(source, input, async (x) => {
    assert.equal(x.notes.workflow, "subscription");
    return good;
  });
  for (const patch of [{ amount: 126 }, { currency: "USD" }, { id: "" }])
    await assert.rejects(
      openOrder(source, input, async () => ({ ...good, ...patch })),
    );
  for (const amountInPaise of [0, -1, 1.2, NaN])
    await assert.rejects(
      openOrder(source, { ...input, amountInPaise }, async () => good),
    );
});
test("legacy slug, explicit mapping and pinned products", () => {
  assert.equal(mappedProduct("lots247-safar-suraksha", undefined, {}), 157);
  assert.equal(mappedProduct("other", undefined, {}), null);
  assert.equal(mappedProduct("other", undefined, { other: 161 }), 161);
  assert.equal(mappedProduct("other", 158, { other: 161 }), 158);
  for (const value of ["158", 0, -1, 1.2, Number.MAX_SAFE_INTEGER + 1])
    assert.equal(mappedProduct("other", value, { other: 161 }), null);
});
test("registration alone cannot activate coverage", () => {
  const a = {
    plan: { providerPlanId: 158 },
    lawyered: { status: "synced", planId: 158 },
  };
  assert.equal(coverage(a), "pending");
  a.lawyered.hasSubscription = true;
  assert.equal(coverage(a), "active");
  assert.equal(coverage({ ...a, expiresAt: new Date(1) }), "expired");
  assert.equal(
    coverage({ ...a, activatedAt: new Date("2099-01-01") }),
    "scheduled",
  );
  a.lawyered.planId = 157;
  assert.equal(coverage(a), "attention");
  a.lawyered.status = "failed";
  assert.equal(coverage(a), "attention");
});
// Transpile the actual provider adapter against an in-memory claim store. No database or network.
function fixture(providerId, failFirst = false) {
  const ts = require("typescript"),
    fs = require("node:fs");
  const row = {
    _id: "app",
    applicationNumber: "demo",
    driver: { name: "Test Driver" },
    plan: { slug: "new", providerPlanId: 158 },
    lawyered: { status: "pending" },
  };
  const requests = [];
  const mock = {
    "./planMapping.js": mapping,
    "../../config/env.js": {
      env: {
        LAWYERED_BASE_URL: "https://mock.invalid",
        LAWYERED_CLIENT_ID: "fixture",
        LAWYERED_CLIENT_SECRET: "fixture",
        LAWYERED_PLAN_MAP: { new: 999 },
      },
    },
    "../../modules/notifications/business.js": {
      alertAdmin: async () => {
        throw new Error("mock notification failure");
      },
    },
    "../../modules/safar-suraksha/SafarSurakshaApplication.js": {
      findOneAndUpdate: async (q) => {
        if (
          ["synced", "in_progress"].includes(row.lawyered.status) ||
          (q["lawyered.status"] === "failed" &&
            row.lawyered.status !== "failed")
        )
          return null;
        row.lawyered.status = "in_progress";
        return row;
      },
      updateOne: async (q, patch) => {
        for (const [key, value] of Object.entries(patch.$set))
          if (key.startsWith("lawyered.")) row.lawyered[key.slice(9)] = value;
      },
    },
  };
  const api = {};
  const js = ts.transpileModule(
    fs.readFileSync("server/integrations/lawyered/lawyeredService.ts", "utf8"),
    { compilerOptions: { target: 9, module: 1, esModuleInterop: true } },
  ).outputText;
  new Function("exports", "require", "fetch", js)(
    api,
    (k) => {
      assert.ok(mock[k], k);
      return mock[k];
    },
    async (url, options) => {
      if (url.endsWith("/token"))
        return Response.json({
          status: "success",
          data: { accessToken: "mock" },
        });
      requests.push(JSON.parse(options.body).planId);
      if (failFirst && requests.length === 1)
        return Response.json({ status: "error" }, { status: 503 });
      return Response.json({
        status: "success",
        data: { userId: 1, planId: providerId, hasSubscription: true },
      });
    },
  );
  return { row, requests, sync: api.syncApplicationToLawyered };
}
test("provider retry uses original snapshot and notification failure cannot re-register", async () => {
  const { row, requests, sync } = fixture(158, true);
  assert.equal(await sync("app"), "failed");
  assert.equal(await sync("app", true), "synced");
  assert.equal(await sync("app"), "ignored");
  assert.deepEqual(requests, [158, 158]);
  assert.equal(coverage(row), "active");
});
test("wrong product confirmation stays on hold without a duplicate submission", async () => {
  const { row, requests, sync } = fixture(159);
  await Promise.all([sync("app"), sync("app")]);
  assert.deepEqual(requests, [158]);
  assert.equal(coverage(row), "attention");
});
test("unmapped historic order never contacts the provider", async () => {
  const { row, requests, sync } = fixture(158);
  row.plan = { slug: "unknown" };
  assert.equal(await sync("app"), "failed");
  assert.deepEqual(requests, []);
});
test("no capture or settlement with a different payment, order, amount or currency", () => {
  const {
    matchesPayment,
  } = require("../server/modules/finance/paymentController.ts");
  const record = { id: "p", order_id: "o", currency: "INR", amount: 70000 };
  assert.ok(matchesPayment(record, "p", "o", 70000));
  for (const patch of [
    { id: "x" },
    { order_id: "x" },
    { amount: 700 },
    { currency: "USD" },
  ])
    assert.equal(
      matchesPayment({ ...record, ...patch }, "p", "o", 70000),
      false,
    );
});
