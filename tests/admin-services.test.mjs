import { test } from "node:test";
import assert from "node:assert/strict";
import Service from "../server/modules/services/Service.ts";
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
const call = async (handler, body = {}, id) => {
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
  await handler({ body, params: { id }, query: {} }, response);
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
