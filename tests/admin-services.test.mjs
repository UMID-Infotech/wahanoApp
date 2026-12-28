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
const call = async (handler, body = {}, id, role) => {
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
    { body, params: { id }, query: {}, user: role ? { role } : undefined },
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
test("missing built-in templates are not service rows and only owner receives them", async (t) => {
  const record = new Service({ ...blank, code: "SAFAR_SURAKSHA" });
  t.mock.method(Service, "find", () => ({
    select: () => ({ sort: async () => [record] }),
  }));
  const { data } = await call(listServices(true), {}, undefined, "admin");
  assert.equal(data.services.length, 1);
  assert.deepEqual(
    data.builtInTemplates.map((t) => t.code),
    ["REVIEW_RATING"],
  );
  assert.equal(data.builtInTemplates[0].integration, "subscription");
  assert.deepEqual(
    (await call(listServices(true), {}, undefined, "sub_admin")).data
      .builtInTemplates,
    [],
  );
  assert.equal(
    (await call(listServices(false))).data.builtInTemplates,
    undefined,
  );
});
test("owner can create a missing built-in only explicitly, inactive and with fixed identity", async (t) => {
  const create = t.mock.method(
    Service,
    "create",
    async (fields) => new Service(fields),
  );
  const review = {
    ...blank,
    name: "Wahano Review & Rating",
    code: "REVIEW_RATING",
    slug: "wahano-review-rating",
    serviceType: "wahano",
    integration: "subscription",
    templateCode: "REVIEW_RATING",
  };
  for (const [body, role, status] of [
    [{ ...review, templateCode: undefined }, "admin", 409],
    [review, "sub_admin", 403],
    [{ ...review, slug: "wrong" }, "admin", 409],
    [{ ...review, isActive: true }, "admin", 400],
    [{ ...review, purchaseEnabled: true }, "admin", 400],
    [{ ...review, serviceType: "third_party" }, "admin", 400],
    [{ ...review, integration: "lawyered" }, "admin", 400],
    [{ ...review, pricePaise: 100 }, "admin", 400],
  ])
    assert.equal((await call(saveService, body, undefined, role)).code, status);
  assert.equal(create.mock.callCount(), 0);
  const { code, data } = await call(saveService, review, undefined, "admin");
  assert.equal(code, 201);
  assert.equal(data.service.builtIn, true);
  assert.equal(data.service.isActive, false);
  assert.equal(data.service.purchaseEnabled, false);
  assert.equal(data.service.webVisible, false);
  assert.equal(data.service.mobileVisible, false);
  assert.equal(data.service.integration, "subscription");
});
test("new external services stay unconnected and cannot impersonate Lawyered", async (t) => {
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
    assert.ok([400, 409].includes((await call(saveService, body)).code));
  }
  assert.equal(create.mock.callCount(), 0);
  const { data, code } = await call(saveService, ext);
  assert.equal(code, 201);
  assert.equal(data.service.purchaseEnabled, false);
  assert.equal(data.service.externalServiceId, "S123");
  assert.equal(data.service.integration, null);
});
test("internal verification requires an explicit manual workflow and does not keep provider IDs", async (t) => {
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
test("Safar can be paused but cannot be deleted, renamed by code or rebound", async (t) => {
  const old = new Service({ ...blank, code: "SAFAR_SURAKSHA", isActive: true });
  const input = {
    ...blank,
    code: old.code,
    serviceType: "third_party",
    integration: "lawyered",
  };
  t.mock.method(Service, "findById", () => ({ select: async () => old }));
  t.mock.method(Service, "findByIdAndUpdate", (_, patch) => ({
    select: async () => new Service(patch.$set),
  }));
  const id = String(old._id);
  assert.equal((await call(deleteService, {}, id)).code, 409);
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
    "./planContent.js": require("../server/modules/safar-suraksha/planContent.ts"),
  };
  const js = ts.transpileModule(
    readFileSync(
      "server/modules/safar-suraksha/safarSurakshaPlanController.ts",
      "utf8",
    ),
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
