const { test } = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const mongoose = require("mongoose");
// Isolate the real schema and parsers from the production DB bootstrap.
function load(path, deps = {}, extra = "") {
  const source = fs.readFileSync("server/modules/" + path + ".ts", "utf8");
  const js = ts.transpileModule(source + extra, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  }).outputText;
  const values = {};
  new Function("exports", "require", js)(values, (key) =>
    key === "mongoose" ? mongoose : (deps[key] ?? {}),
  );
  return values;
}
const model = load("safar-suraksha/SafarSurakshaPlan", {
  "../../config/safarSurakshaCollections.js": {
    collections: { plans: "isolated_plans" },
  },
  "../services/iconUrl.js": load("services/iconUrl"),
});
const { readHighlights, readBenefits } = load(
  "safar-suraksha/safarSurakshaPlanController",
  {
    "./SafarSurakshaPlan.js": model,
  },
  "\nexport {readHighlights,readBenefits};",
);
const title = { en: "Support", hi: "सहायता", hinglish: "Help" };
const url = "https://cdn.example.org/a.png?x=1";
test("legacy and custom icons survive plan save and reload without changing benefit IDs", async () => {
  const highlights = readHighlights(
    [...model.PLAN_ICONS, url].map((icon) => ({ icon, text: title })),
  );
  const benefits = readBenefits([{ title }, { title, icon: url }]);
  const plan = new model.default({ highlights, benefits });
  await plan.validate(["highlights", "benefits"]);
  const stored = plan.toJSON();
  assert.deepEqual(
    stored.highlights.map((h) => h.icon),
    [...model.PLAN_ICONS, url],
  );
  assert.deepEqual(
    stored.benefits.map((b) => b.id),
    ["support", "support-2"],
  );
  assert.equal(stored.benefits[0].icon, undefined);
  assert.equal(stored.benefits[1].icon, url);
  assert.equal(readBenefits([{ title, icon: "" }])[0].icon, undefined);
});
test("unsafe URLs and unknown preset names rejected before save", () => {
  for (const icon of [
    "javascript:alert(1)",
    "http://test/a.png",
    "data:image/png,foo",
    "https://a:b@cdn.example/x",
    "unknown",
    url + "x".repeat(500),
  ]) {
    assert.throws(() => readHighlights([{ text: title, icon }]), /icon/);
    assert.throws(() => readBenefits([{ title, icon }]), /icon/);
  }
});

test("new public content has a database uniqueness key without changing legacy records", () => {
  const indexes = model.default.schema.indexes();
  assert.ok(
    indexes.some(
      ([keys, opts]) =>
        keys.catalogueContentKey === 1 && opts.unique && opts.sparse,
    ),
  );
  assert.equal(new model.default({}).catalogueContentKey, undefined);
});

function contentController({
  service,
  duplicate = false,
  existing,
  race = false,
} = {}) {
  const writes = [],
    checks = [],
    cleaned = [];
  const fake = {
    exists: async (query) => {
      checks.push(query);
      return duplicate && !!query.$or;
    },
    init: async () => {},
    create: async (fields) => {
      if (race) throw Object.assign(new Error("duplicate"), { code: 11000 });
      writes.push(fields);
      return new model.default(fields);
    },
    findById: () => ({ select: async () => existing }),
  };
  const controller = load("safar-suraksha/safarSurakshaPlanController", {
    "./SafarSurakshaPlan.js": { ...model, __esModule: true, default: fake },
    "../services/Service.js": {
      __esModule: true,
      default: {
        findOne: (query) => ({
          select: async () =>
            service &&
            String(query._id) === String(service._id) &&
            !service.archived
              ? service
              : null,
        }),
      },
    },
    "../safar-suraksha/planContent.js": {},
    "./planContent.js": { mediaKeys: [], safarOnly: {}, youtubeLink: (x) => x },
    "../../config/env.js": { env: { LAWYERED_PLAN_MAP: {} } },
    "../../integrations/lawyered/planMapping.js": {
      productId: (x) => (Number.isSafeInteger(x) && x > 0 ? x : null),
      mappedProduct: (_, saved) => saved ?? null,
    },
    "../finance/paymentController.js": {
      integration: (s) => s.activationWorkflow,
    },
    "../../integrations/imagekit/imagekitService.js": {
      ImageKitConfigError: class extends Error {},
      isImageKitConfigured: () => true,
      deleteImage: async (id) => cleaned.push(id),
    },
  });
  async function request(handler, body, id, withImage = true) {
    const res = {
      code: 200,
      status(n) {
        this.code = n;
        return this;
      },
      json(data) {
        this.data = data;
      },
    };
    await handler(
      {
        body: { data: JSON.stringify(body) },
        params: { id },
        ...(withImage
          ? {
              verifiedPlanImages: {
                cardImage: {
                  fileId: "verified-file",
                  url: "https://example.test/card.jpg",
                },
              },
            }
          : {}),
      },
      res,
    );
    return res;
  }
  return { controller, request, writes, checks, cleaned };
}
const master = {
  _id: new mongoose.Types.ObjectId("012345678901234567890123"),
  code: "CHALLAN_PAY",
  slug: "challan-pay",
  name: "Challan Pay",
  pricePaise: 50000,
  costPaise: 0,
  gstPercent: 18,
  validityDays: 365,
};
const input = {
  serviceId: String(master._id),
  status: "active",
  slug: "random",
  provider: { name: "Random Provider" },
  name: title,
  price: { amount: 1, gstPercent: 0, isPlaceholder: true },
  purchaseCostPaise: 999,
  validityDays: 7,
  tagline: title,
  audience: title,
  summary: title,
  highlights: [{ icon: "shield", text: title }],
  benefits: [],
  ctas: { explore: { label: title }, purchase: { label: title } },
};
test("create content uses only existing service identity and master terms; arbitrary request fields ignored", async () => {
  const c = contentController({ service: master });
  const r = await c.request(c.controller.createSafarSurakshaPlan, input);
  assert.equal(r.code, 201, r.data?.message);
  const record = c.writes[0];
  assert.equal(String(record.catalogueContentKey), String(master._id));
  assert.equal(record.slug, master.slug);
  assert.equal(record.name.en, master.name);
  assert.equal(record.provider.name, master.name);
  assert.equal(record.price.amount, 500);
  assert.equal(record.price.totalAmount, 590);
  assert.equal(record.price.isPlaceholder, false);
  assert.equal(record.purchaseCostPaise, 0);
  assert.equal(record.validityDays, 365);
  assert.equal(c.cleaned.length, 0);
});
test("missing, unknown or archived service, existing content, and duplicate insert race cannot create content", async () => {
  for (const [options, body, status] of [
    [{ service: master }, { ...input, serviceId: undefined }, 400],
    [
      { service: master },
      { ...input, serviceId: "222222222222222222222222" },
      400,
    ],
    [{ service: { ...master, archived: true } }, input, 400],
    [{ service: { ...master, pricePaise: undefined } }, input, 400],
    [{ service: master, duplicate: true }, input, 409],
    [{ service: master, race: true }, input, 409],
  ]) {
    const c = contentController(options);
    assert.equal(
      (await c.request(c.controller.createSafarSurakshaPlan, body)).code,
      status,
    );
    assert.equal(c.writes.length, 0);
    assert.deepEqual(c.cleaned, ["verified-file"]);
  }
});
test("content edit preserves legacy price, name, URL and Lawyered mapping even with forged fields", async () => {
  const service = {
    ...master,
    code: "SAFAR_SURAKSHA",
    activationWorkflow: "lawyered",
  };
  const old = new model.default({
    ...input,
    serviceId: master._id,
    serviceCode: service.code,
    slug: "legacy-plan",
    providerPlanId: 157,
    image: { card: "old.jpg" },
    updatedAt: new Date("2026-12-25T00:00:00Z"),
  });
  old.save = async () => old;
  const c = contentController({ service, existing: old });
  const body = {
    ...input,
    providerPlanId: 999,
    updatedAt: old.updatedAt.toISOString(),
  };
  assert.equal(
    (
      await c.request(
        c.controller.updateSafarSurakshaPlan,
        body,
        String(old._id),
        false,
      )
    ).code,
    400,
  );
  const r = await c.request(
    c.controller.updateSafarSurakshaPlan,
    {
      ...body,
      providerPlanId: 157,
      tagline: { en: "New", hi: "New", hinglish: "New" },
    },
    String(old._id),
    false,
  );
  assert.equal(r.code, 200, r.data?.message);
  assert.equal(old.providerPlanId, 157);
  assert.equal(old.slug, "legacy-plan");
  assert.equal(old.name.en, title.en);
  assert.equal(old.price.amount, 1);
  assert.equal(old.purchaseCostPaise, 999);
  assert.equal(old.validityDays, 7);
  assert.equal(old.tagline.en, "New");
});
