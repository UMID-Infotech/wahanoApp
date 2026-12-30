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

async function editor(
  record,
  confirmed = true,
  draft = null,
  code = "SAFAR_SURAKSHA",
  invalidResponse = false,
) {
  let options,
    data,
    stateCalls = 0;
  const requests = [],
    prompts = [];
  const api = load("apps/web/src/features/admin/components/ServiceTerms.tsx", {
    "@tanstack/react-router": { Link: () => null },
    "@tanstack/react-query": {
      useQuery: (o) => {
        options = o;
        return { data };
      },
    },
    react: {
      useState: (initial) => [
        ++stateCalls % 6 === 2 ? draft : initial,
        () => {},
      ],
      useRef: (initial) => ({ current: initial }),
    },
    "react/jsx-runtime": {
      jsx: () => null,
      jsxs: () => null,
      Fragment: "Fragment",
    },
    "@/shared/api/api": {
      apiRequest: async (url, init) => {
        if (!init) return { plans: record ? [record] : [] };
        requests.push({ url, ...init });
        if (invalidResponse) return { plan: { _id: id } };
        const body = init.body;
        return {
          plan:
            code === "SAFAR_SURAKSHA"
              ? {
                  _id: id,
                  updatedAt,
                  price: {
                    amount: body.pricePaise / 100,
                    gstPercent: body.gstPercent,
                    isPlaceholder: false,
                  },
                  purchaseCostPaise: body.costPaise,
                  validityDays: body.validityDays,
                }
              : { _id: id, updatedAt, ...body },
        };
      },
    },
    "@/shared/api/safarSurakshaPlanService": {
      getAdminSafarSurakshaPlans: async () => (record ? [record] : []),
    },
    "@/shared/components/ui/input": { Input: () => null },
    "@/shared/components/ui/button": { Button: () => null },
    "../purchases": { money: (n) => String(n) },
  });
  const service = {
    _id: id,
    integration: code === "SAFAR_SURAKSHA" ? "lawyered" : "subscription",
    code,
    name: "Service",
  };
  api.useServiceTerms(service);
  data = await options.queryFn();
  const form = api.useServiceTerms(service);
  const oldWindow = global.window;
  global.window = {
    confirm: (message) => {
      prompts.push(message);
      return confirmed;
    },
  };
  try {
    form.validatePricing();
    if (form.confirmPrice()) await form.savePlan();
  } finally {
    global.window = oldWindow;
  }
  return { requests, prompts };
}

test("missing validity is never silently replaced by a yearly default", async () => {
  assert.deepEqual(await editor(legacy), { requests: [], prompts: [] });
});
test("legacy indicative price and explicitly entered validity require confirmation", async () => {
  const { requests, prompts } = await editor(legacy, true, terms);
  assert.equal(prompts.length, 1);
  assert.match(prompts[0], /Indicative price/);
  assert.match(prompts[0], /Final price/);
  assert.equal(requests.length, 1);
  assert.deepEqual(requests[0], {
    url: "/api/admin/safar-suraksha/plans/" + id + "/pricing",
    method: "PATCH",
    body: { ...terms, updatedAt, confirmFinalPrice: true },
  });
});

test("cancel does not write pricing", async () => {
  const { requests, prompts } = await editor(legacy, false, terms);
  assert.equal(prompts.length, 1);
  assert.equal(requests.length, 0);
});

test("only missing validity is persisted, even when price is already final", async () => {
  const { requests } = await editor(
    {
      ...legacy,
      price: { ...legacy.price, isPlaceholder: false },
    },
    true,
    terms,
  );
  assert.equal(requests[0].body.validityDays, 365);
});

test("only indicative price still requires confirmation when validity is saved", async () => {
  const { requests, prompts } = await editor({ ...legacy, validityDays: 365 });
  assert.equal(prompts.length, 1);
  assert.equal(requests[0].body.confirmFinalPrice, true);
});

test("unchanged final pricing causes no update, while an explicitly edited price does", async () => {
  const record = {
    ...legacy,
    validityDays: 365,
    price: { ...legacy.price, isPlaceholder: false },
  };
  assert.deepEqual(await editor(record), { requests: [], prompts: [] });
  const { requests } = await editor(record, true, {
    ...terms,
    pricePaise: 219900,
  });
  assert.equal(requests[0].body.pricePaise, 219900);
  assert.equal(requests[0].body.confirmFinalPrice, true);
});

test("Review Rating pricing retains existing PUT behavior without Safar confirmation flag", async () => {
  const rate = {
    _id: id,
    name: "Review",
    days: 30,
    active: true,
    updatedAt,
    ...terms,
  };
  const { requests } = await editor(
    rate,
    true,
    { ...terms, validityDays: 31 },
    "REVIEW_RATING",
  );
  assert.equal(requests[0].method, "PUT");
  assert.equal(requests[0].body.days, 31);
  assert.equal(Object.hasOwn(requests[0].body, "confirmFinalPrice"), false);
});

test("empty Review plan list permits metadata editing without a phantom pricing write", async () => {
  assert.deepEqual(await editor(null, true, null, "REVIEW_RATING"), {
    requests: [],
    prompts: [],
  });
});
test("missing input and incomplete mutation responses fail closed", async () => {
  await assert.rejects(
    editor(legacy, true, {
      ...terms,
      validityDays: undefined,
      pricePaise: 200000,
    }),
    /Enter margin/,
  );
  await assert.rejects(
    editor(legacy, true, terms, "SAFAR_SURAKSHA", true),
    /could not be verified/,
  );
});
function backend({ conflict = false, entries = [] } = {}) {
  const writes = [];
  const chain = {
    select: () => chain,
    sort: () => chain,
    lean: async () => entries,
  };
  const api = load("server/modules/services/planPricing.ts", {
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

// Render real hook JSX as a lightweight tree, with persistent React state and
// a controllable in-memory API. The separate integration suite uses real Mongo.
function reviewEditor({
  rows = [],
  canCreate = true,
  failRefresh = false,
  uncertainCreate = false,
} = {}) {
  let data,
    cursor = 0,
    options;
  const states = [],
    refs = [],
    calls = [];
  let refCursor = 0;
  let next = 1;
  const copy = (value) => JSON.parse(JSON.stringify(value));
  const jsx = (type, props) => ({ type, props });
  const api = load("apps/web/src/features/admin/components/ServiceTerms.tsx", {
    "@tanstack/react-query": {
      useQuery: (o) => {
        options = o;
        return {
          data,
          refetch: async () => {
            if (failRefresh) return { isError: true };
            data = await options.queryFn();
            return { data, isError: false };
          },
        };
      },
    },
    react: {
      useState: (initial) => {
        const i = cursor++;
        if (!(i in states)) states[i] = initial;
        return [
          states[i],
          (v) => {
            states[i] = v;
          },
        ];
      },
      useRef: (initial) => {
        const i = refCursor++;
        return (refs[i] ??= { current: initial });
      },
    },
    "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "Fragment" },
    "@/shared/api/api": {
      apiRequest: async (url, init) => {
        if (!init) return { plans: copy(rows) };
        calls.push({ url, ...init });
        const index = rows.findIndex((p) => url.endsWith("/" + p._id));
        const saved = {
          ...(index >= 0 ? rows[index] : {}),
          ...init.body,
          _id: index >= 0 ? rows[index]._id : String(next++).padStart(24, "0"),
          updatedAt: new Date(
            Date.parse(updatedAt) + next * 1000,
          ).toISOString(),
        };
        if (index >= 0) rows[index] = saved;
        else rows.push(saved);
        if (uncertainCreate && init.method === "POST")
          throw new Error("Connection lost");
        return { plan: copy(saved) };
      },
    },
    "@/shared/api/safarSurakshaPlanService": {
      getAdminSafarSurakshaPlans: async () => [],
    },
    "@/shared/components/ui/input": { Input: "Input" },
    "@/shared/components/ui/button": { Button: "Button" },
    "../purchases": { money: (n) => String(n) },
  });
  const service = {
    _id: id,
    integration: "subscription",
    code: "REVIEW_RATING",
    name: "Review",
  };
  const render = () => {
    cursor = refCursor = 0;
    return api.useServiceTerms(service, canCreate);
  };
  function nodes(node, predicate) {
    if (Array.isArray(node)) return node.flatMap((n) => nodes(n, predicate));
    if (!node || typeof node !== "object") return [];
    return [
      ...(predicate(node) ? [node] : []),
      ...nodes(node.props?.children, predicate),
    ];
  }
  const find = (predicate) => nodes(render().editor, predicate)[0];
  const input = (label) => {
    const target = find(
      (n) => n.type === "label" && n.props.children?.[0] === label,
    );
    return nodes(target, (n) => n.type === "Input")[0];
  };
  const button = (name) =>
    find(
      (n) => ["Button", "button"].includes(n.type) && n.props.children === name,
    );
  const fill = (name, price, cost, gst, days) => {
    for (const [label, value] of [
      ["Plan name", name],
      ["Wahano margin (₹)", price],
      ["Cost to Wahano (₹, GST included)", cost],
      ["GST (%)", gst],
      ["Validity (days)", days],
    ]) {
      input(label).props.onChange({ target: { value: String(value) } });
    }
  };
  return {
    calls,
    rows,
    render,
    find,
    input,
    button,
    fill,
    async ready() {
      render();
      data = await options.queryFn();
    },
    async click(name) {
      button(name).props.onClick();
      await new Promise(setImmediate);
    },
    chooseNew() {
      find((n) => n.type === "select").props.onChange({
        target: { value: "__new_review_plan__" },
      });
    },
    allowRefresh() {
      failRefresh = false;
    },
  };
}

test("inline Review editor creates first and additional plans, reloads and edits selected plan", async () => {
  const old = global.window;
  global.window = { confirm: () => true };
  try {
    const e = reviewEditor();
    await e.ready();
    for (const label of [
      "Plan name",
      "Wahano margin (₹)",
      "Cost to Wahano (₹, GST included)",
      "GST (%)",
      "Validity (days)",
    ])
      assert.equal(e.input(label).props.value, "");
    assert.equal(
      e.find((n) => n.type === "input" && n.props.type === "checkbox").props
        .checked,
      false,
    );
    await e.click("Create plan");
    assert.equal(
      e.calls.length,
      0,
      "blank commercial fields must not create a plan",
    );
    e.fill("Monthly", 99, 0, 0, 30);
    assert.throws(() => e.render().validatePricing(), /Use Create plan/);
    await e.click("Create plan");
    assert.equal(e.calls[0].method, "POST");
    assert.equal(e.calls[0].url, "/api/admin/review-prices");
    assert.equal(e.calls[0].body.active, false);
    assert.equal(e.calls[0].body.gstPercent, 0);
    assert.equal(e.calls[0].body.costPaise, 0);
    assert.equal(e.input("Plan name").props.value, "Monthly");
    e.chooseNew();
    assert.equal(e.input("Validity (days)").props.value, "");
    e.fill("Quarterly", 249, 50, 18, 90);
    await e.click("Create plan");
    assert.equal(e.rows.length, 2);
    assert.equal(e.input("Plan name").props.value, "Quarterly");
    e.input("Wahano margin (₹)").props.onChange({ target: { value: "259" } });
    await e.click("Save plan pricing");
    assert.equal(e.calls[2].method, "PUT");
    assert.equal(e.calls[2].url, "/api/admin/review-prices/" + e.rows[1]._id);
    assert.equal(e.rows[0].pricePaise, 9900);
    assert.equal(e.rows[1].pricePaise, 30137);
    assert.equal(e.input("Wahano margin (₹)").props.value, 259);
  } finally {
    global.window = old;
  }
});

test("inline create is hidden without existing pricing permission", async () => {
  const e = reviewEditor({ canCreate: false });
  await e.ready();
  assert.equal(e.button("Create plan"), undefined);
  assert.equal(e.input("Plan name"), undefined);
  assert.equal(e.calls.length, 0);
});

test("inline Review save blocks duplicate create after ambiguous response or failed refresh", async () => {
  const old = global.window;
  global.window = { confirm: () => true };
  try {
    for (const options of [{ failRefresh: true }, { uncertainCreate: true }]) {
      const e = reviewEditor(options);
      await e.ready();
      e.fill("Monthly", 99, 20, 18, 30);
      const click = e.button("Create plan").props.onClick;
      click();
      click(); // two clicks before the next React render
      await new Promise(setImmediate);
      assert.equal(e.calls.length, 1);
      assert.equal(e.rows.length, 1);
      assert.equal(e.button("Create plan"), undefined);
      e.allowRefresh();
      await e.click("Reload plans");
      assert.equal(e.input("Plan name").props.value, "Monthly");
      assert.equal(e.calls.length, 1);
    }
  } finally {
    global.window = old;
  }
});
