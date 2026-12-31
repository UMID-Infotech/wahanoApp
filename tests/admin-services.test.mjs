import { test } from "node:test";
import assert from "node:assert/strict";
import Service, {
  initializeServiceCatalog,
} from "../server/modules/services/Service.ts";
import {
  listServices,
  saveService,
  deleteService,
} from "../server/modules/services/serviceController.ts";
import { serviceIdentifiers } from "../apps/web/src/features/admin/serviceIdentifiers.ts";

const blank = {
  name: "Example",
  code: "EXAMPLE",
  slug: "example",
  displayOrder: 1,
  isActive: false,
};
const call = async (handler, body = {}, id, role, query = {}) => {
  const response = {
    code: 200,
    status(code) {
      this.code = code;
      return this;
    },
    json(data) {
      this.data = data;
    },
  };
  await handler(
    { body, params: { id }, query, user: role ? { role } : undefined },
    response,
  );
  return response;
};
test("service names generate valid slugs and unique punctuation is normalized", () => {
  assert.deepEqual(serviceIdentifiers("  Roadside & Help! "), {
    slug: "roadside-help",
    code: "ROADSIDE_HELP",
  });
  assert.equal(serviceIdentifiers("24/7 Care").code, "SERVICE_24_7_CARE");
});
test("legacy Safar and Review return fixed workflows, only admins get the options", async (t) => {
  const records = ["SAFAR_SURAKSHA", "REVIEW_RATING"].map(
    (code) => new Service({ ...blank, code }),
  );
  t.mock.method(Service, "find", () => ({
    select: () => ({ sort: async () => records }),
  }));
  const { data } = await call(listServices(true));
  assert.equal(data.services[0].serviceType, "third_party");
  assert.equal(data.services[0].integration, "lawyered");
  assert.equal(data.services[1].integration, "subscription");
  assert.ok(data.integrationOptions.some((o) => o.workflow === "manual_badge"));
  assert.equal(
    (await call(listServices(false))).data.integrationOptions,
    undefined,
  );
});
test("catalog initialization only initializes indexes and never creates defaults", async (t) => {
  const init = t.mock.method(Service, "init", async () => Service);
  const update = t.mock.method(Service, "updateOne", async () => {
    throw Error("unexpected upsert");
  });
  const create = t.mock.method(Service, "create", async () => {
    throw Error("unexpected create");
  });
  await initializeServiceCatalog();
  assert.equal(init.mock.callCount(), 1);
  assert.equal(update.mock.callCount(), 0);
  assert.equal(create.mock.callCount(), 0);
});
test("catalogue has only database records, no built-in templates", async (t) => {
  const record = new Service({ ...blank, code: "SAFAR_SURAKSHA" });
  t.mock.method(Service, "find", () => ({
    select: () => ({ sort: async () => [record] }),
  }));
  const { data } = await call(listServices(true), {}, undefined, "admin");
  assert.equal(data.services.length, 1);
  assert.equal(data.builtInTemplates, undefined);
  assert.equal(data.services[0].builtIn, undefined);
});
test("integrated services use the ordinary create action, inactive and with compatible type", async (t) => {
  t.mock.method(Service, "exists", async () => null);
  const create = t.mock.method(
    Service,
    "create",
    async (fields) => new Service(fields),
  );
  const review = {
    ...blank,
    code: "REVIEW_RATING",
    name: "Wahano Review & Rating",
    slug: "wahano-review-rating",
    serviceType: "wahano",
  };
  for (const [body, role, status] of [
    [review, "sub_admin", 403],
    [{ ...review, isActive: true }, "admin", 400],
    [{ ...review, serviceType: "third_party" }, "admin", 400],
    [{ ...review, integration: "lawyered" }, "admin", 400],
    [{ ...review, pricePaise: 100 }, "admin", 400],
  ])
    assert.equal((await call(saveService, body, undefined, role)).code, status);
  assert.equal(create.mock.callCount(), 0);
  const { code, data } = await call(saveService, review, undefined, "admin");
  assert.equal(code, 201);
  assert.equal(data.service.builtIn, undefined);
  assert.equal(data.service.isActive, false);
  assert.equal(data.service.purchaseEnabled, false);
  assert.equal(data.service.integration, "subscription");
});
test("new external services stay unconnected and cannot impersonate Lawyered", async (t) => {
  t.mock.method(Service, "exists", async () => null);
  const create = t.mock.method(
    Service,
    "create",
    async (fields) => new Service(fields),
  );
  const ext = {
    ...blank,
    serviceType: "third_party",
    externalServiceId: "S123",
  };
  for (const body of [
    blank,
    { ...ext, integration: "lawyered" },
    { ...ext, purchaseEnabled: true },
    { ...ext, badgeRequests: true },
    { ...ext, code: " SAFAR_SURAKSHA " },
  ]) {
    assert.ok([400, 403, 409].includes((await call(saveService, body)).code));
  }
  assert.equal(create.mock.callCount(), 0);
  const { data, code } = await call(saveService, ext);
  assert.equal(code, 201);
  assert.equal(data.service.purchaseEnabled, false);
  assert.equal(data.service.externalServiceId, "S123");
  assert.equal(data.service.integration, null);
});
test("internal verification requires an explicit manual workflow and does not keep provider IDs", async (t) => {
  t.mock.method(Service, "exists", async () => null);
  t.mock.method(Service, "create", async (fields) => new Service(fields));
  const input = {
    ...blank,
    serviceType: "wahano",
    badgeRequests: true,
    externalServiceId: "123",
  };
  assert.equal(
    (await call(saveService, { ...input, integration: "subscription" })).code,
    400,
  );
  const { data } = await call(saveService, {
    ...input,
    integration: "manual_badge",
  });
  assert.equal(data.service.integration, "manual_badge");
  assert.equal(data.service.externalServiceId, "");
});
test("Safar can be paused, but its adapter identity cannot be renamed or rebound", async (t) => {
  t.mock.method(Service, "exists", async () => null);
  const old = new Service({ ...blank, code: "SAFAR_SURAKSHA", isActive: true });
  const input = {
    ...blank,
    code: old.code,
    serviceType: "third_party",
    integration: "lawyered",
  };
  t.mock.method(Service, "findById", () => ({ select: async () => old }));
  t.mock.method(Service, "findOneAndUpdate", (_, patch) => ({
    select: async () => new Service(patch.$set),
  }));
  const id = String(old._id);
  assert.equal((await call(deleteService, {}, id, "admin")).code, 400);
  assert.equal(
    (await call(saveService, { ...input, code: "OTHER" }, id)).code,
    409,
  );
  assert.equal(
    (await call(saveService, { ...input, integration: "manual_badge" }, id))
      .code,
    400,
  );
  const { data } = await call(saveService, input, id);
  assert.equal(data.service.isActive, false);
  assert.equal(data.service.integration, "lawyered");
});

// Stub the database-bound model before loading the controller. No Atlas connection.
import ts from "typescript";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
function planHandlers(plan) {
  const mocks = {
    "../../config/env.js": { env: { LAWYERED_PLAN_MAP: {} } },
    "./SafarSurakshaPlan.js": {
      __esModule: true,
      default: { findById: () => ({ select: async () => plan }) },
      PLAN_STATUSES: ["active", "inactive"],
    },
    "../../integrations/imagekit/imagekitService.js": {},
    "../../integrations/lawyered/planMapping.js": require("../server/integrations/lawyered/planMapping.ts"),
    "../finance/paymentController.js": require("../server/modules/finance/paymentController.ts"),
    "../services/Service.js": Service,
    "../services/publicOffers.js": require("../server/modules/services/publicOffers.ts"),
    "./planContent.js": require("../server/modules/safar-suraksha/planContent.ts"),
  };
  return loadController("safar-suraksha/safarSurakshaPlanController", mocks);
}
function loadController(path, mocks) {
  const js = ts.transpileModule(
    readFileSync("server/modules/" + path + ".ts", "utf8"),
    { compilerOptions: { target: 9, module: 1, esModuleInterop: true } },
  ).outputText;
  const api = {};
  new Function("exports", "require", js)(
    api,
    (key) => mocks[key] ?? require(key),
  );
  return api;
}
test("existing Safar edit and status toggle retain ID 157 without assigning it to other services", async () => {
  const id = "012345678901234567890123";
  const plan = {
    slug: "lots247-safar-suraksha",
    toJSON() {
      return { slug: this.slug };
    },
    async save() {},
  };
  const api = planHandlers(plan);
  const read = async () =>
    (await call(api.getAdminSafarSurakshaPlanById, {}, id)).data.plan;
  assert.equal((await read()).providerPlanId, 157);
  assert.equal(
    (await call(api.updateSafarSurakshaPlanStatus, { status: "inactive" }, id))
      .data.plan.providerPlanId,
    157,
  );
  plan.serviceCode = "OTHER";
  assert.equal((await read()).providerPlanId, undefined);
  plan.serviceCode = "SAFAR_SURAKSHA";
  plan.slug = "other";
  assert.equal(
    (await call(api.updateSafarSurakshaPlanStatus, { status: "active" }, id))
      .code,
    400,
  );
  plan.providerPlanId = 158;
  assert.equal(
    (await call(api.updateSafarSurakshaPlanStatus, { status: "active" }, id))
      .data.plan.providerPlanId,
    158,
  );
});

function comboHandlers(extra = {}) {
  const Plan = { find() {} },
    Rate = { find() {} },
    Subscription = { findOneAndUpdate() {} },
    Application = { findOne() {} },
    Payment = { findOne() {} },
    Bill = {
      findOne() {},
      findById() {},
      updateOne() {},
      findOneAndUpdate() {},
    };
  const api = loadController("services/combo", {
    "./Service.js": { __esModule: true, default: Service, visible: () => ({}) },
    "../safar-suraksha/SafarSurakshaPlan.js": Plan,
    "../safar-suraksha/SafarSurakshaApplication.js": Application,
    "../finance/models.js": { Payment, Request: Bill },
    "../reviews/models.js": { Plan: Rate, Subscription },
    "../finance/paymentController.js": require("../server/modules/finance/paymentController.ts"),
    "../users/User.js": {},
    "../reviews/subscriptions.js": {},
    "../safar-suraksha/safarSurakshaApplicationController.js": {},
    "../../integrations/lawyered/lawyeredService.js": {},
    "#wahano-pricing": require("../packages/utils/pricing.js"),
    ...extra,
  });
  return { ...api, Plan, Rate, Subscription, Application, Payment, Bill };
}
test("combos bind two different individual services to their own active plans", async (t) => {
  const { resolveItems, comboPage, Plan, Rate } = comboHandlers();
  const a = "1".repeat(24),
    b = "2".repeat(24),
    p = "3".repeat(24),
    q = "4".repeat(24);
  const services = [
    {
      _id: a,
      code: "SAFAR_SURAKSHA",
      name: "Cover",
      isActive: true,
      purchaseEnabled: true,
    },
    {
      _id: b,
      code: "REVIEW_RATING",
      name: "Review",
      isActive: true,
      purchaseEnabled: true,
    },
  ];
  const rates = [{ _id: q, service: b, name: "Pro", days: 30 }];
  for (const [model, rows] of [
    [Service, services],
    [Plan, [{ _id: p, serviceId: a, name: { en: "Gold" } }]],
    [Rate, rates],
  ]) {
    t.mock.method(model, "find", () => ({
      select() {
        return this;
      },
      lean: async () => rows,
    }));
  }
  const items = [
    { serviceId: a, planId: p },
    { serviceId: b, planId: q },
  ];
  for (const invalid of [
    [items[0]],
    [items[0], items[0]],
    [items[0], { serviceId: b, planId: p }],
  ]) {
    await assert.rejects(resolveItems(invalid, false));
  }
  assert.deepEqual(
    (await resolveItems(items, true)).map((i) => i.workflow),
    ["lawyered", "subscription"],
  );
  const s = new Service({
    ...blank,
    serviceType: "combo",
    comboItems: items,
    pricePaise: 10000,
    costPaise: 7000,
    gstPercent: 18,
    validityDays: 30,
    purchaseEnabled: true,
  });
  const simple = items.map(({ serviceId }) => ({ serviceId }));
  assert.deepEqual(
    (await resolveItems(simple, false)).map((i) => i.planId),
    [undefined, undefined],
  );
  assert.deepEqual(
    (await resolveItems(simple, true)).map((i) => i.planId),
    [p, q],
  );
  rates.push({ ...rates[0], _id: "5".repeat(24) });
  await assert.rejects(resolveItems(simple, true), /unambiguous/);
  const page = await comboPage(s);
  rates.length = 0;
  await resolveItems(simple, false);
  await assert.rejects(resolveItems(simple, true), /unambiguous/);
  rates.push({ _id: q, service: b, name: "Pro", days: 30 });
  assert.equal(page.plans[0].price.totalAmount, 118);
  assert.equal(page.combo.includes.length, 2);
  assert.equal(page.purchaseEnabled, true);
  assert.equal("costPaise" in page, false);
  services[1].isActive = false;
  assert.equal((await comboPage(s)).purchaseEnabled, false);
  services[1].serviceType = "combo";
  await assert.rejects(resolveItems(items, false));
});

test("combo activation verifies payment and retries only pending items", async (t) => {
  const { activateCombo, Payment, Bill, Application, Subscription } =
    comboHandlers({
      "../reviews/subscriptions.js": {
        grantSubscription: async (...args) => grants.push(args),
      },
      "../../integrations/lawyered/lawyeredService.js": {
        syncApplicationToLawyered: async () => {
          attempts++;
          return offline ? "failed" : "synced";
        },
      },
    });
  const grants = [];
  let attempts = 0;
  const b = {
    service: "combo",
    amountPaise: 11800,
    combo: [
      { serviceId: "a", workflow: "lawyered" },
      { serviceId: "b", workflow: "subscription", rate: { days: 90 } },
    ],
    comboPending: ["a", "b"],
  };
  t.mock.method(Bill, "findOne", (filter) => {
    assert.equal(filter.status, "paid");
    assert.equal(filter.driver, "driver");
    return { select: async () => b };
  });
  t.mock.method(Bill, "findById", () => ({ orFail: async () => b }));
  t.mock.method(Bill, "updateOne", async (_, update) => {
    b.comboPending = b.comboPending.filter(
      (i) => i !== update.$pull.comboPending,
    );
  });
  let paid = false,
    offline = true;
  t.mock.method(Payment, "findOne", async (f) => {
    assert.equal(f.status, "successful");
    assert.equal(f.amountPaise, 11800);
    return paid ? { verifiedAt: new Date(), paymentId: "proof" } : null;
  });
  const review = t.mock.method(Subscription, "findOneAndUpdate", () => ({
    orFail: async () => ({ status: "pending", _id: "review" }),
  }));
  t.mock.method(Application, "findOne", async () => {
    return { _id: "app", lawyered: { status: "pending" } };
  });
  const run = () => activateCombo("bill", "driver");
  assert.equal(await run(), undefined);
  assert.equal(review.mock.callCount(), 0);
  paid = true;
  assert.deepEqual(await run(), ["a"]);
  offline = false;
  assert.deepEqual(await run(), []);
  assert.deepEqual(await run(), []);
  assert.equal(review.mock.callCount(), 1);
  assert.equal(grants.length, 1);
  assert.equal(grants[0][3], 90);
  assert.equal(attempts, 2);
});

test("combo checkout ignores client pricing and reuses the unpaid bill", async (t) => {
  const { startCombo, Plan, Rate, Bill } = comboHandlers();
  const ids = ["1".repeat(24), "2".repeat(24)];
  const s = new Service({
    ...blank,
    updatedAt: new Date(),
    serviceType: "combo",
    validityDays: 60,
    pricePaise: 10000,
    costPaise: 5000,
    gstPercent: 18,
    comboItems: ids.map((serviceId) => ({ serviceId })),
  });
  t.mock.method(Service, "findOne", () => ({ select: async () => s }));
  t.mock.method(Service, "find", () => ({
    lean: async () =>
      ids.map((_id) => ({
        _id,
        code: "CUSTOM" + _id,
        name: _id,
        serviceType: "wahano",
        isActive: true,
        purchaseEnabled: true,
      })),
  }));
  for (const model of [Plan, Rate])
    t.mock.method(model, "find", () => ({
      select() {
        return this;
      },
      lean: async () => [],
    }));
  let bill = null;
  t.mock.method(Bill, "findOne", (f) =>
    f.status ? { sort: async () => null } : bill,
  );
  const created = t.mock.method(Bill, "findOneAndUpdate", (_, change) => ({
    orFail: async () => (bill = { ...change.$setOnInsert, id: "only" }),
  }));
  const res = {
    json(v) {
      this.data = v;
    },
    status() {
      return this;
    },
  };
  for (let i = 0; i < 2; i++)
    await startCombo(
      {
        params: { id: s.id },
        user: { _id: "driver" },
        body: { amountPaise: 1 },
      },
      res,
    );
  assert.equal(res.data.id, "only");
  assert.equal(created.mock.callCount(), 1);
  assert.equal(bill.amountPaise, 11800);
  assert.deepEqual(bill.comboPending, ids);
});

test("service availability controls new sales without a separate switch", async (t) => {
  t.mock.method(Service, "exists", async () => null);
  t.mock.method(Service, "create", async (fields) => new Service(fields));
  for (const [isActive, comingSoon, enabled] of [
    [true, false, true],
    [true, true, false],
    [false, false, false],
  ]) {
    const result = await call(saveService, {
      ...blank,
      serviceType: "wahano",
      isActive,
      comingSoon,
    });
    assert.equal(result.data.service.purchaseEnabled, enabled);
  }
  const external = await call(saveService, {
    ...blank,
    isActive: true,
    serviceType: "third_party",
  });
  assert.equal(external.data.service.purchaseEnabled, false);
});

test("duplicate display orders are rejected before write", async (t) => {
  t.mock.method(Service, "exists", async (q) =>
    q.displayOrder === 3 ? {} : null,
  );
  const result = await call(saveService, {
    ...blank,
    serviceType: "wahano",
    displayOrder: 3,
  });
  assert.equal(result.code, 409);
  assert.match(result.data.message, /display order/i);
});
test("delete requires admin confirmation, protects combo members and retains history (including integrated services)", async (t) => {
  const item = new Service({ ...blank, code: "SAFAR_SURAKSHA" }),
    id = String(item._id);
  t.mock.method(Service, "findById", () => ({ select: async () => item }));
  let linked = true;
  t.mock.method(Service, "exists", async () => (linked ? {} : null));
  const write = t.mock.method(Service, "updateOne", async () => ({
    modifiedCount: 1,
  }));
  const remove = (role, confirm) =>
    call(deleteService, {}, id, role, { confirm });
  assert.equal((await remove("sub_admin", item.code)).code, 403);
  assert.equal((await remove("admin", "")).code, 400);
  assert.equal((await remove("admin", item.code)).code, 409);
  assert.equal(write.mock.callCount(), 0);
  linked = false;
  assert.equal((await remove("admin", item.code)).code, 200);
  assert.equal(write.mock.calls[0].arguments[1].$set.archived, true);
  assert.equal(write.mock.calls[0].arguments[1].$set.isActive, false);
});

test("catalogue migration previews and updates only missing service types, keeping IDs, prices and flags", async () => {
  const { reconcileServiceTypes } =
    await import("../server/migrations/safarSurakshaPlans.ts");
  const rows = [
    { _id: "1", code: "SAFAR_SURAKSHA", pricePaise: 123, isActive: true },
    { _id: "2", code: "REVIEW_RATING", serviceType: "wahano", isActive: false },
    { _id: "3", code: "CUSTOM", pricePaise: 456 },
  ];
  const writes = [];
  const db = {
    collection(name) {
      assert.equal(name, "services");
      return {
        find(query) {
          return {
            toArray: async () =>
              rows.filter((row) => query.code.$in.includes(row.code)),
          };
        },
        async updateOne(query, patch) {
          writes.push([query, patch]);
          const row = rows.find(
            (r) =>
              r._id === query._id &&
              r.code === query.code &&
              r.serviceType == null,
          );
          if (!row) return { matchedCount: 0, modifiedCount: 0 };
          Object.assign(row, patch.$set);
          return { matchedCount: 1, modifiedCount: 1 };
        },
      };
    },
  };
  const before = structuredClone(rows);
  const preview = await reconcileServiceTypes(db, false);
  assert.deepEqual(preview.changes, [
    { code: "SAFAR_SURAKSHA", serviceType: "third_party" },
  ]);
  assert.deepEqual(rows, before);
  assert.equal(writes.length, 0);
  assert.equal((await reconcileServiceTypes(db, true)).updated, 1);
  assert.deepEqual(rows[0], { ...before[0], serviceType: "third_party" });
  assert.deepEqual(rows.slice(1), before.slice(1));
  assert.equal((await reconcileServiceTypes(db, true)).updated, 0);
  delete rows[0].serviceType;
  rows[1].serviceType = "third_party";
  await assert.rejects(
    reconcileServiceTypes(db, true),
    /Conflicting service type/,
  );
  assert.equal(writes.length, 1);
});

test("catalogue terms migration copies an existing plan without overwriting references or creating services", async () => {
  const { reconcileCommercialTerms } =
    await import("../server/migrations/safarSurakshaPlans.ts");
  const services = [
    { _id: "service", code: "SAFAR_SURAKSHA" },
    { _id: "review", code: "REVIEW_RATING" },
  ];
  const plans = [
    {
      _id: "plan",
      providerPlanId: 157,
      price: { amount: 1999, gstPercent: 18, isPlaceholder: false },
      purchaseCostPaise: 70000,
      validityDays: 364,
    },
  ];
  const original = structuredClone(plans);
  let writes = 0;
  const db = {
    collection(name) {
      return {
        find() {
          return {
            toArray: async () =>
              name === "services"
                ? services.filter((s) => !s.commercePlanId)
                : name === "services_and_plans"
                  ? plans
                  : [],
          };
        },
        async updateOne(query, patch) {
          assert.equal(name, "services");
          writes++;
          Object.assign(
            services.find((s) => s._id === query._id),
            patch.$set,
          );
          return { matchedCount: 1 };
        },
      };
    },
  };
  const preview = await reconcileCommercialTerms(db, false);
  assert.equal(preview.length, 1);
  assert.equal(writes, 0);
  assert.equal(preview[0].terms.pricePaise, 199900);
  plans.push({ ...plans[0], _id: "ambiguous" });
  await assert.rejects(reconcileCommercialTerms(db, true), /Multiple active/);
  assert.equal(writes, 0);
  plans.pop();
  await reconcileCommercialTerms(db, true);
  assert.equal(services[0].commercePlanId, "plan");
  assert.equal(services[0].validityDays, 364);
  assert.equal(services[1].pricePaise, undefined);
  assert.deepEqual(plans, original);
  assert.equal((await reconcileCommercialTerms(db, true)).length, 0);
  assert.equal(writes, 1);
});
test("catalogue terms replace only the linked offer and do not mutate technical or historical data", async () => {
  const { safarCommercial, reviewCommercial, matchesCommercial } =
    await import("../server/modules/services/publicOffers.ts");
  const service = {
    commercePlanId: "plan",
    pricePaise: 200000,
    costPaise: 70000,
    gstPercent: 18,
    validityDays: 364,
  };
  const plan = {
    _id: "plan",
    providerPlanId: 157,
    price: { amount: 1999, gstPercent: 18, totalAmount: 2358.82 },
    validityDays: 365,
  };
  const effective = safarCommercial(service, plan);
  assert.equal(effective.price.totalAmount, 2360);
  assert.equal(effective.validityDays, 364);
  assert.equal(effective.providerPlanId, 157);
  assert.equal(plan.price.amount, 1999);
  assert.equal(matchesCommercial(service, "other"), false);
  const review = { _id: "plan", pricePaise: 100, gstPercent: 0, days: 30 };
  assert.equal(reviewCommercial(service, review).pricePaise, 200000);
  assert.equal(review.days, 30);
});

test("explicit database activation settings override legacy routing defaults", async () => {
  const { integration } =
    await import("../server/modules/finance/paymentController.ts");
  assert.equal(
    integration({
      code: "SAFAR_SURAKSHA",
      serviceType: "third_party",
      activationWorkflow: null,
    }),
    null,
  );
  assert.equal(
    integration({
      code: "SAFAR_SURAKSHA",
      serviceType: "third_party",
      activationWorkflow: "lawyered",
    }),
    "lawyered",
  );
  assert.equal(
    integration({
      code: "CUSTOM",
      serviceType: "third_party",
      activationWorkflow: "lawyered",
    }),
    null,
  );
  const { reconcileServiceBindings } =
    await import("../server/migrations/safarSurakshaPlans.ts");
  const rows = [
    { _id: "one", code: "SAFAR_SURAKSHA" },
    { _id: "two", code: "CUSTOM", serviceType: "wahano" },
    { _id: "three", code: "REVIEW_RATING", activationWorkflow: null },
  ];
  let writes = 0;
  const db = {
    collection() {
      return {
        find: () => ({
          toArray: async () =>
            rows.filter((r) => r.activationWorkflow === undefined),
        }),
        async updateOne(query, patch) {
          writes++;
          Object.assign(
            rows.find((r) => r._id === query._id),
            patch.$set,
          );
          return { matchedCount: 1 };
        },
      };
    },
  };
  assert.equal((await reconcileServiceBindings(db, false)).length, 2);
  assert.equal(writes, 0);
  await reconcileServiceBindings(db, true);
  assert.equal(rows[0].activationWorkflow, "lawyered");
  assert.equal(rows[1].activationWorkflow, null);
  assert.equal(rows[2].activationWorkflow, null);
  assert.equal((await reconcileServiceBindings(db, true)).length, 0);
});

test("saving Review service pricing creates at most one stable technical record and retains its ID", async (t) => {
  const { Plan } = await import("../server/modules/reviews/models.ts");
  let old = new Service({
    ...blank,
    code: "REVIEW_RATING",
    serviceType: "wahano",
    activationWorkflow: "subscription",
    isActive: true,
  });
  t.mock.method(Service, "exists", async () => null);
  t.mock.method(Service, "findById", () => ({ select: async () => old }));
  t.mock.method(Service, "findOneAndUpdate", (_, patch) => ({
    select: async () => {
      old.set(patch.$set);
      return old;
    },
  }));
  t.mock.method(Plan, "find", () => ({
    select: () => ({ limit: async () => [] }),
  }));
  let exists = false;
  t.mock.method(Plan, "exists", async () => (exists ? { _id: old._id } : null));
  const writes = t.mock.method(Plan, "updateOne", async (filter, patch) => {
    assert.equal(String(filter._id), String(old._id));
    assert.equal(patch.$setOnInsert.days, 180);
    exists = true;
    return {};
  });
  const body = {
    ...blank,
    code: old.code,
    serviceType: "wahano",
    integration: "subscription",
    pricePaise: 50000,
    costPaise: 0,
    gstPercent: 18,
    validityDays: 180,
    isActive: true,
  };
  const first = await call(saveService, body, String(old._id), "admin");
  assert.equal(first.code, 200);
  assert.equal(String(first.data.service.commercePlanId), String(old._id));
  assert.equal(first.data.service.pricePaise, 50000);
  assert.equal(
    (
      await call(
        saveService,
        { ...body, pricePaise: 60000 },
        String(old._id),
        "admin",
      )
    ).code,
    200,
  );
  assert.equal(old.pricePaise, 60000);
  assert.equal(writes.mock.callCount(), 1);
});

test("missing business rules are not synthesized or inserted", async (t) => {
  const { Rules } = await import("../server/modules/operations/models.ts");
  const { activeRules, findActiveRule, pick } =
    await import("../server/modules/rules/rules.ts");
  const query = t.mock.method(Rules, "findOne", () => ({
    sort: () => ({ lean: async () => null }),
  }));
  const write = t.mock.method(Rules, "updateOne", () =>
    assert.fail("unexpected implicit rule write"),
  );
  assert.equal(await findActiveRule("wallet"), null);
  await assert.rejects(activeRules("wallet"), /Configure wallet/);
  assert.deepEqual(pick("commission", { agentPaise: 12345 }), {
    agentPaise: 12345,
  });
  assert.equal(query.mock.callCount(), 2);
  assert.equal(write.mock.callCount(), 0);
});
