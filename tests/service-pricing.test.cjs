const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const ts = require("typescript");

// Execute real handlers and the pricing hook with isolated model/UI doubles.
// Never import the real DB configuration or contact an API.
function load(path, mocks) {
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  const api = {};
  new Function("exports", "require", outputText)(api, (key) => {
    if (key.endsWith("/utils/pricing.js"))
      return load("packages/utils/pricing.js", {});
    if (Object.hasOwn(mocks, key)) return mocks[key];
    throw Error("Unexpected module: " + key);
  });
  return api;
}

const id = "012345678901234567890123";
const updatedAt = "2026-12-27T00:00:00.000Z";
const terms = {
  pricePaise: 199900,
  costPaise: 70000,
  gstPercent: 18,
  validityDays: 365,
};
const legacy = {
  _id: id,
  name: { en: "Safar Suraksha" },
  status: "active",
  updatedAt,
  purchaseCostPaise: 70000,
  price: {
    amount: 1999,
    gstPercent: 18,
    totalAmount: 2358.82,
    period: "year",
    isPlaceholder: true,
  },
};

function editor(service, draft = null) {
  const jsx = (type, props) => ({ type, props });
  const api = load("apps/web/src/features/admin/components/ServiceTerms.tsx", {
    react: { useState: () => [draft, () => {}] },
    "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "Fragment" },
    "@/shared/components/ui/input": { Input: "Input" },
    "../purchases": { money: (n) => String(n) },
  });
  return api.useServiceTerms(service);
}
function nodes(node) {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!node || typeof node !== "object") return [];
  return [node, ...nodes(node.props?.children)];
}
test("all service types share four commercial fields, no separate plan controls", () => {
  for (const serviceType of ["third_party", "wahano", "combo"]) {
    for (const integration of ["lawyered", "subscription", null]) {
      for (const _id of ["", id]) {
        const form = editor({ ...terms, _id, serviceType, integration });
        assert.deepEqual(form.values, terms);
        assert.equal(
          nodes(form.editor).filter((n) => n.type === "Input").length,
          4,
        );
        assert.equal(
          nodes(form.editor).filter(
            (n) => n.type === "select" || n.type === "button",
          ).length,
          0,
        );
        assert.equal(form.historyPath, _id ? "services/" + id : "");
        assert.equal(form.shouldSavePricing, false);
      }
    }
  }
});
test("missing commercial terms stay unconfigured; incomplete drafts are rejected", () => {
  const form = editor({ _id: id, integration: "subscription" });
  assert.equal(form.values.validityDays, undefined);
  assert.equal(form.values.pricePaise, undefined);
  assert.doesNotThrow(() => form.validatePricing());
  assert.throws(
    () => editor({ _id: id }, { pricePaise: 100 }).validatePricing(),
    /Enter valid/,
  );
});
test("commercial changes require confirmation and preserve prior terms", () => {
  const form = editor({ ...terms, _id: id }, { ...terms, validityDays: 364 });
  assert.equal(form.shouldSavePricing, true);
  assert.doesNotThrow(() => form.validatePricing());
  const old = global.window;
  try {
    global.window = {
      confirm: (text) => {
        assert.match(text, /Existing purchases keep their original terms/);
        return false;
      },
    };
    assert.equal(form.confirmPrice(), false);
    global.window = { confirm: () => true };
    assert.equal(form.confirmPrice(), true);
    assert.equal(form.values.validityDays, 364);
  } finally {
    global.window = old;
  }
});
function backend({ conflict = false, entries = [], linked = false } = {}) {
  const writes = [];
  const chain = {
    select: () => chain,
    sort: () => chain,
    lean: async () => entries,
  };
  const api = load("server/modules/services/planPricing.ts", {
    "./Service.js": {
      __esModule: true,
      default: { exists: async () => linked },
    },
    "../safar-suraksha/planContent.js": {
      safarOnly: { serviceCode: "SAFAR_SURAKSHA" },
    },
    mongoose: { isObjectIdOrHexString: (i) => /^[a-f0-9]{24}$/.test(i) },
    "../safar-suraksha/SafarSurakshaPlan.js": {
      __esModule: true,
      default: {
        findOneAndUpdate: (filter, patch, options) => {
          writes.push({ filter, patch, options });
          return {
            select: async () => (conflict ? null : { _id: id, updatedAt }),
          };
        },
      },
      calculateTotalWithGst: (amount, gst) =>
        Math.round(amount * (100 + gst)) / 100,
    },
    "../operations/models.js": { Activity: { find: () => chain } },
  });
  const call = async (fn, body, params = { id }) => {
    const res = {
      code: 200,
      data: undefined,
      status(code) {
        this.code = code;
        return this;
      },
      json(data) {
        this.data = data;
      },
      set() {
        return this;
      },
    };
    await fn({ body, params }, res);
    return res;
  };
  return { api, writes, call };
}
test("confirmed patch updates only the selected plan's commercial terms incl. validity and flag", async () => {
  const { api, call, writes } = backend();
  const res = await call(api.updateSafarPrice, {
    ...terms,
    updatedAt,
    confirmFinalPrice: true,
  });
  assert.equal(res.code, 200);
  assert.deepEqual(writes[0].filter, {
    serviceCode: "SAFAR_SURAKSHA",
    _id: id,
    updatedAt: new Date(updatedAt),
  });
  assert.deepEqual(writes[0].patch.$set, {
    "price.amount": 1999,
    "price.gstPercent": 18,
    "price.totalAmount": 2358.82,
    "price.isPlaceholder": false,
    purchaseCostPaise: 70000,
    validityDays: 365,
  });
  assert.equal(writes[0].options.runValidators, true);
});
test("legacy callers and false confirmations preserve existing indicative flag; invalid confirmation is rejected", async () => {
  const { api, call, writes } = backend();
  for (const body of [
    { ...terms, updatedAt },
    { ...terms, updatedAt, confirmFinalPrice: false },
  ]) {
    assert.equal((await call(api.updateSafarPrice, body)).code, 200);
  }
  assert.ok(
    writes.every((w) => !Object.hasOwn(w.patch.$set, "price.isPlaceholder")),
  );
  assert.equal(
    (
      await call(api.updateSafarPrice, {
        ...terms,
        updatedAt,
        confirmFinalPrice: "true",
      })
    ).code,
    400,
  );
  assert.equal(writes.length, 2);
});
test("stale and invalid updates fail closed", async () => {
  const { api, call, writes } = backend({ conflict: true });
  assert.equal(
    (
      await call(api.updateSafarPrice, {
        ...terms,
        updatedAt,
        confirmFinalPrice: true,
      })
    ).code,
    409,
  );
  assert.equal(
    (
      await call(api.updateSafarPrice, {
        ...terms,
        updatedAt,
        validityDays: null,
        confirmFinalPrice: true,
      })
    ).code,
    400,
  );
  assert.equal(writes.length, 1);
});
test("audit history retains an indicative-to-final change even if price did not change", async () => {
  const before = {
    price: { amount: 1999, gstPercent: 18, isPlaceholder: true },
    validityDays: 365,
  };
  const after = { ...before, price: { ...before.price, isPlaceholder: false } };
  const { api, call } = backend({
    entries: [{ at: updatedAt, identity: "test", before, after }],
  });
  const res = await call(api.priceHistory, {}, { module: "plans", id });
  assert.equal(res.data.history.length, 1);
  assert.equal(res.data.history[0].before.isPlaceholder, true);
  assert.equal(res.data.history[0].after.isPlaceholder, false);
  assert.match(
    readFileSync("server/modules/operations/accessRoutes.ts", "utf8"),
    /"price\.isPlaceholder",/,
  );
});

test("legacy plan pricing cannot override a catalogue-linked record", async () => {
  const { api, call, writes } = backend({ linked: true });
  const result = await call(api.updateSafarPrice, {
    ...terms,
    updatedAt,
    confirmFinalPrice: true,
  });
  assert.equal(result.code, 409);
  assert.equal(writes.length, 0);
});
