import test from "node:test";
import assert from "node:assert/strict";
import {
  saveAndVerifyTerms,
  fetchTerms,
} from "../apps/web/src/features/admin/termsAdmin.ts";
import * as website from "../apps/web/src/shared/api/website.ts";
import { GlobalTerms } from "../server/modules/operations/models.ts";
import { requireTerms } from "../server/modules/finance/models.ts";
const text = { en: "English policy", hi: "Hindi policy", hinglish: "" };
const row = { ...text, _id: 1, publishedAt: new Date().toISOString() };
test("missing translations resolve to English for all checkouts", () => {
  assert.equal(website.resolveTerms(row, "hi").locale, "hi");
  assert.equal(website.resolveTerms(row, "hinglish").locale, "en");
  assert.equal(website.resolveTerms(null, "en"), undefined);
});
test("empty and oversized terms cannot be published", async () => {
  for (const en of ["  ", "a".repeat(30001)])
    await assert.rejects(
      saveAndVerifyTerms(() => assert.fail(), 0, { ...text, en }),
      /English/,
    );
  await assert.rejects(
    fetchTerms(async () => ({})),
    /version history/,
  );
});
test("publish requires exact read-back and matching revision", async () => {
  const api = async (path, options) => {
    assert.equal(path, "/api/admin/global-terms");
    if (!options) return { history: [row] };
    assert.deepEqual(options.body, { ...text, baseVersion: 0 });
    return { current: row };
  };
  assert.deepEqual(await saveAndVerifyTerms(api, 0, text), [row]);
  await assert.rejects(
    saveAndVerifyTerms(async () => ({ current: { ...row, _id: 2 } }), 0, text),
    /response/,
  );
  await assert.rejects(
    saveAndVerifyTerms(
      async () => ({ current: row, history: [{ ...row, hi: "changed" }] }),
      0,
      text,
    ),
    /confirm/,
  );
});
test("backend rejects absent, stale, unchecked and unpublished language claims", async (t) => {
  let current = row;
  t.mock.method(GlobalTerms, "findOne", () => ({
    sort: () => ({ select: () => ({ lean: async () => current }) }),
  }));
  const valid = { accepted: true, version: 1, locale: "en" };
  async function check(termsAcceptance) {
    let ok = false;
    const res = {
      locals: {},
      status(code) {
        assert.equal(code, 412);
        return this;
      },
      json() {},
    };
    await requireTerms({ body: { termsAcceptance } }, res, () => {
      ok = true;
    });
    assert.equal(ok, !!res.locals.termsAcceptance);
    return res.locals.termsAcceptance;
  }
  for (const bad of [
    undefined,
    { ...valid, version: 0 },
    { ...valid, accepted: false },
    { ...valid, locale: "hinglish" },
    { ...valid, locale: "other" },
  ])
    assert.equal(await check(bad), undefined);
  const result = await check({ ...valid, acceptedAt: "fake" });
  assert.equal(result.version, 1);
  assert.equal(result.locale, "en");
  assert.ok(result.acceptedAt instanceof Date);
  current = null;
  assert.equal(await check(valid), undefined);
});
import ts from "typescript";
import { readFileSync } from "node:fs";
import * as termsAdmin from "../apps/web/src/features/admin/termsAdmin.ts";

test("editor has no service selector and publishes a verified global version", async () => {
  const slots = [];
  let i = 0,
    data = [];
  const jsx = (type, props, key) => ({ type, props, key });
  const react = {
    useState(initial) {
      const n = i++;
      if (!(n in slots)) slots[n] = initial;
      return [
        slots[n],
        (v) => {
          slots[n] = v;
        },
      ];
    },
    useRef(initial) {
      const n = i++;
      return (slots[n] ??= { current: initial });
    },
  };
  const api = async (path, opts) =>
    opts ? { current: row } : { history: [row] };
  const modules = {
    "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "Fragment" },
    react,
    "@tanstack/react-query": {
      useQuery: () => ({ data }),
      useQueryClient: () => ({
        setQueryData: (_, next) => {
          data = next;
        },
        invalidateQueries() {},
      }),
    },
    "@/shared/api/api": { apiRequest: api },
    "@/shared/api/website": website,
    "@/shared/components/ui/button": { Button: "Button" },
    "@/shared/components/ui/textarea": { Textarea: "Textarea" },
    "@/shared/api/serviceMaster": { getServices: async () => [] },
    "../termsAdmin": termsAdmin,
  };
  const source = readFileSync(
    new URL(
      "../apps/web/src/features/admin/components/WebsiteEditor.tsx",
      import.meta.url,
    ),
    "utf8",
  );
  const output = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const exported = {};
  new Function("exports", "require", output)(exported, (key) => {
    if (!(key in modules)) throw Error(key);
    return modules[key];
  });
  function* nodes(n) {
    if (Array.isArray(n)) {
      for (const x of n) yield* nodes(x);
    } else if (n?.props) {
      yield n;
      yield* nodes(n.props.children);
    }
  }
  const render = () => {
    i = 0;
    return [...nodes(exported.WebsiteEditor({ page: "terms" }))];
  };
  const pick = (type) => render().find((n) => n.type === type);
  const button = (label) =>
    render().find((n) => n.type === "Button" && n.props.children === label);
  assert.ok(!pick("select"));
  assert.ok(button("Publish terms").props.disabled);
  pick("Textarea").props.onChange({ target: { value: text.en } });
  button("Hindi").props.onClick();
  pick("Textarea").props.onChange({ target: { value: text.hi } });
  assert.equal(button("Publish terms").props.disabled, false);
  button("Publish terms").props.onClick();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(data[0]._id, 1);
  assert.equal(pick("Textarea").props.value, text.hi);
  assert.ok(button("Publish new version").props.disabled);
});

test("Option A requires only payment terms until this service has an active policy", async () => {
  const { acceptServiceTerms } =
    await import("../server/modules/finance/models.ts");
  const policy = {
    serviceId: "a",
    code: "REVIEW_RATING",
    active: true,
    en: "Extra terms",
    hi: "",
  };
  const check = (serviceTerms, serviceId, service = "REVIEW_RATING") => {
    const res = {
      locals: { serviceTerms, termsAcceptance: { version: 2 } },
      status(code) {
        assert.equal(code, 412);
        return this;
      },
      json() {},
    };
    const ok = acceptServiceTerms(
      { body: { termsAcceptance: { serviceId, locale: "hi" } } },
      res,
      service,
    );
    return ok ? res.locals.termsAcceptance : null;
  };
  assert.ok(check(undefined));
  assert.ok(check([{ ...policy, active: false }]));
  assert.ok(check([{ ...policy, en: " " }]));
  assert.ok(check([policy], undefined, "SAFAR_SURAKSHA"));
  assert.equal(check([policy]), null);
  assert.equal(check([policy], "other"), null);
  assert.deepEqual(check([policy], "a"), {
    version: 2,
    serviceId: "a",
    serviceLocale: "en",
  });
  assert.equal(
    check([{ ...policy, hi: "Hindi" }], "a", "a").serviceLocale,
    "hi",
  );
});

test("service edits preserve global text, previous versions and other services", async (t) => {
  process.argv.push("--demo");
  const { websiteAdmin, publicWebsite } =
    await import("../server/modules/services/website.ts");
  const { default: Service } =
    await import("../server/modules/services/Service.ts");
  const express = (await import("express")).default;
  const records = [{ _id: 1, en: "Payment", hi: "", hinglish: "" }];
  t.mock.method(GlobalTerms, "findOne", () => ({
    sort: () => ({
      select: () => ({ lean: async () => structuredClone(records.at(-1)) }),
    }),
  }));
  t.mock.method(GlobalTerms, "create", async (value) => {
    records.push(value);
    return value;
  });
  t.mock.method(Service, "findById", (id) => ({
    select: () => ({ lean: async () => ({ _id: id, name: id, code: id }) }),
  }));
  const server = express()
    .use(
      express.json(),
      (req, res, next) => {
        req.user = { _id: "admin" };
        next();
      },
      websiteAdmin,
      publicWebsite,
    )
    .listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const url = "http://127.0.0.1:" + server.address().port;
  const a = "a".repeat(24),
    b = "b".repeat(24);
  async function publish(
    serviceId,
    en,
    active = true,
    baseVersion = records.length,
    expected = 201,
  ) {
    const r = await fetch(url + "/global-terms", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        serviceId,
        baseVersion,
        active,
        en,
        hi: "",
        hinglish: "",
      }),
    });
    assert.equal(r.status, expected);
  }
  await publish(a, "A");
  await publish(b, "B");
  await publish(a, "A2", false);
  await publish(b, "stale", true, 1, 409);
  assert.equal(records[1].serviceTerms[0].en, "A");
  assert.equal(records[3].en, "Payment");
  assert.equal(records[3].serviceTerms.length, 2);
  await publish(undefined, "Updated payment");
  const { current } = await (await fetch(url + "/terms")).json();
  assert.equal(current.en, "Updated payment");
  assert.deepEqual(
    current.serviceTerms.map((p) => p.en),
    ["B"],
  );
});

test("admin verifies the selected service and its active status on read-back", async () => {
  const scope = { serviceId: "abc", active: false };
  const current = {
    ...row,
    _id: 2,
    serviceTerms: [{ ...scope, ...text, en: "Service" }],
  };
  const draft = { ...text, en: "Service" };
  const request = async (path, opts) => {
    if (opts) {
      assert.deepEqual(opts.body, { ...draft, ...scope, baseVersion: 1 });
      return { current };
    }
    return { history: [current] };
  };
  assert.deepEqual(await saveAndVerifyTerms(request, 1, draft, scope), [
    current,
  ]);
  await assert.rejects(
    saveAndVerifyTerms(
      async (path, opts) =>
        opts ? { current } : { history: [{ ...current, serviceTerms: [] }] },
      1,
      draft,
      scope,
    ),
    /confirm/,
  );
});
