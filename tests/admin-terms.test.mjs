import test from "node:test";
import assert from "node:assert/strict";
import {
  selectedService,
  findTerms,
  savedTermsRows,
  saveAndVerifyTerms,
  fetchTerms,
} from "../apps/web/src/features/admin/termsAdmin.ts";

const services = [
  { _id: "s1", name: "Safar" },
  { _id: "s2", name: "Review" },
];
const row = (service = "s1", locale = "en", terms = "Terms 1", _id = "r1") => ({
  _id,
  service,
  locale,
  terms,
});
test("scoped selector cannot keep an ID outside the displayed service list", () => {
  assert.equal(selectedService(services, "s2"), "s2");
  assert.equal(selectedService([services[0]], "s2"), "s1");
  assert.equal(selectedService([], "s2"), "");
});
test("saved records list joins service IDs and exact language, skips blank and ambiguous content", () => {
  const records = [
    row(),
    row("s1", "hi", "Hindi terms", "r2"),
    row("s2", "en", "  ", "r3"),
    row("other", "hi", "Not scoped", "r4"),
  ];
  assert.deepEqual(
    savedTermsRows(services, records).map((x) => [
      x.service.name,
      x.language.label,
      x.row._id,
    ]),
    [
      ["Safar", "English", "r1"],
      ["Safar", "Hindi", "r2"],
    ],
  );
  assert.equal(
    findTerms([...records, row("s1", "en", "Duplicate", "r5")], "s1", "en"),
    undefined,
  );
  assert.deepEqual(savedTermsRows([services[1]], records), []);
});
test("save create then update uses exactly the same service/language and verifies a fresh list", async () => {
  const requests = [];
  let records = [];
  const api = async (path, options) => {
    requests.push([path, options]);
    if (options?.method === "PUT") {
      const { locale, terms } = options.body;
      const previous = records.find(
        (x) => x.service === "s1" && x.locale === locale,
      );
      const saved = row("s1", locale, terms, previous?._id ?? "r1");
      records = [...records.filter((x) => x._id !== saved._id), saved];
      return { content: saved };
    }
    return { content: records };
  };
  assert.deepEqual(await saveAndVerifyTerms(api, "s1", "en", "  First  "), [
    row("s1", "en", "First"),
  ]);
  assert.deepEqual(await saveAndVerifyTerms(api, "s1", "en", "Updated"), [
    row("s1", "en", "Updated"),
  ]);
  assert.equal(records.length, 1);
  assert.deepEqual(
    requests.map((x) => x[0]),
    [
      "/api/admin/service-content/s1",
      "/api/admin/service-content",
      "/api/admin/service-content/s1",
      "/api/admin/service-content",
    ],
  );
  assert.deepEqual(requests[0][1], {
    method: "PUT",
    body: { section: "terms", locale: "en", terms: "First" },
  });
});
test("bad response, failed read-back, changed text and duplicate terms never report save success", async () => {
  const request = (confirmed, read) => async (_path, opts) =>
    opts ? confirmed : read();
  await assert.rejects(
    saveAndVerifyTerms(
      request({ content: row("s2") }, () => ({ content: [] })),
      "s1",
      "en",
      "Terms 1",
    ),
    /response could not be verified/,
  );
  await assert.rejects(
    saveAndVerifyTerms(
      request({ content: row() }, () => {
        throw Error("offline");
      }),
      "s1",
      "en",
      "Terms 1",
    ),
    /could not be read back/,
  );
  await assert.rejects(
    saveAndVerifyTerms(
      request({ content: row() }, () => ({
        content: [row("s1", "en", "Changed")],
      })),
      "s1",
      "en",
      "Terms 1",
    ),
    /could not be confirmed/,
  );
  await assert.rejects(
    saveAndVerifyTerms(
      request({ content: row() }, () => ({
        content: [row(), row("s1", "en", "Terms 1", "r2")],
      })),
      "s1",
      "en",
      "Terms 1",
    ),
    /could not be confirmed/,
  );
  await assert.rejects(
    saveAndVerifyTerms(
      () => {
        throw Error("must not send");
      },
      "s1",
      "en",
      " ",
    ),
    /enter its terms/,
  );
  await assert.rejects(
    fetchTerms(async () => ({ content: null })),
    /could not be loaded/,
  );
});

import ts from "typescript";
import { readFileSync } from "node:fs";
import * as termsAdmin from "../apps/web/src/features/admin/termsAdmin.ts";

test("editor submits controlled content, lists verified records, edits saved language and honors global service scope", async () => {
  const slots = [];
  let i = 0,
    scopeId = "",
    data = {
      services,
      content: [row("s2", "hi", "Existing review terms", "r2")],
    },
    scrolls = 0;
  const requests = [];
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
  const api = async (path, opts) => {
    requests.push([path, opts]);
    if (opts) {
      const { locale, terms } = opts.body;
      const service = path.split("/").at(-1);
      const existing = data.content.find(
        (c) => c.service === service && c.locale === locale,
      );
      const saved = {
        ...row(
          service,
          locale,
          terms,
          existing?._id ?? (service === "payment" ? "global" : "r1"),
        ),
        termsActive: opts.body.termsActive,
      };
      data = {
        ...data,
        content: [...data.content.filter((c) => c._id !== saved._id), saved],
      };
      return { content: saved };
    }
    return { content: data.content };
  };
  const modules = {
    "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "Fragment" },
    react,
    "@tanstack/react-query": {
      useQuery: () => ({ data, isPending: false, isFetching: false }),
      useQueryClient: () => ({
        cancelQueries: async () => {},
        setQueryData: (_key, updater) => {
          data = updater(data);
        },
        invalidateQueries: async () => {},
      }),
    },
    "@/features/admin/scope": { useScope: () => ({ id: scopeId }) },
    "@/shared/api/api": { apiRequest: api },
    "@/shared/api/serviceMaster": { getServices: async () => services },
    "@/shared/components/ui/button": { Button: "Button" },
    "@/shared/components/ui/textarea": { Textarea: "Textarea" },
    "@/shared/components/ui/table": Object.fromEntries(
      [
        "Table",
        "TableBody",
        "TableCell",
        "TableHead",
        "TableHeader",
        "TableRow",
      ].map((k) => [k, k]),
    ),
    "../accessFormat": { select: "" },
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
  assert.equal(pick("Textarea").props.value, "");
  assert.equal(
    render().find((n) => n.type === "Button" && n.props.type === "submit").props
      .disabled,
    true,
  );
  pick("Textarea").props.onChange({ target: { value: "New Safar terms" } });
  assert.equal(pick("Textarea").props.value, "New Safar terms");
  const form = pick("form");
  form.props.ref.current = { scrollIntoView: () => scrolls++ };
  form.props.onSubmit({ preventDefault() {} });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(pick("Textarea").props.value, "New Safar terms");
  assert.ok(
    render().some(
      (n) =>
        n.props.role === "status" &&
        n.props.children === "Terms & conditions saved.",
    ),
  );
  assert.ok(
    render().some(
      (n) => n.type === "p" && n.props.children === "New Safar terms",
    ),
  );
  const edit = render().find(
    (n) => n.props["aria-label"] === "Edit Review Hindi terms",
  );
  edit.props.onClick();
  assert.equal(scrolls, 1);
  assert.equal(pick("Textarea").props.value, "Existing review terms");
  assert.equal(render().find((n) => n.type === "select").props.value, "s2");
  render()
    .find((n) => n.props.children === "Create Payment T&C")
    .props.onClick();
  pick("Textarea").props.onChange({ target: { value: "Payment test" } });
  pick("form").props.onSubmit({ preventDefault() {} });
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(render().some((n) => n.props.children === "Edit Payment T&C"));
  assert.equal(pick("Textarea").props.value, "Payment test");
  edit.props.onClick();
  scopeId = "s1";
  assert.equal(render().find((n) => n.type === "select").props.value, "s1");
  assert.ok(
    !render().some((n) => n.props["aria-label"] === "Edit Review Hindi terms"),
  );
});

test("order guard requires payment terms and any published service terms for the server-selected service", async (t) => {
  process.argv.push("--demo");
  const { allowPayment } =
    await import("../server/modules/services/website.ts");
  const { Content } = await import("../server/modules/operations/models.ts");
  const { default: Service } =
    await import("../server/modules/services/Service.ts");
  const updatedAt = new Date(),
    serviceId = "0123456789abcdef01234567";
  const payment = { paymentTranslations: { en: "Test payment" }, updatedAt };
  const row = { terms: "Test service", updatedAt };
  const mockQuery = (value) => ({
    select() {
      return this;
    },
    async lean() {
      return value();
    },
  });
  t.mock.method(Service, "exists", async () => ({ _id: serviceId }));
  let global = payment,
    rows = [row];
  t.mock.method(Content, "findOne", () => mockQuery(() => global));
  t.mock.method(Content, "find", () => mockQuery(() => rows));
  const consent = {
    accepted: true,
    locale: "en",
    serviceId,
    paymentVersion: updatedAt.toISOString(),
    serviceVersion: updatedAt.toISOString(),
  };
  const res = {
    status(code) {
      assert.equal(code, 403);
      return this;
    },
    json(body) {
      assert.match(body.message, /Payment temporarily unavailable/);
    },
  };
  const check = (changes = {}) =>
    allowPayment(res, { _id: serviceId }, { ...consent, ...changes });
  assert.equal(await check(), true);
  for (const change of [
    { accepted: false },
    { serviceId: "other" },
    { locale: "hi" },
    { paymentVersion: "old" },
    { serviceVersion: "old" },
  ])
    assert.equal(await check(change), false);
  for (global of [
    null,
    { ...payment, termsActive: false },
    { ...payment, paymentTranslations: { en: " " } },
  ])
    assert.equal(await check(), false);
  global = payment;
  assert.equal(await check({ serviceVersion: undefined }), false);
  rows = [row, row];
  assert.equal(await check(), false);
  for (rows of [
    [],

    [{ ...row, termsActive: false }],
    [{ ...row, terms: " " }],
  ]) {
    assert.equal(await check({ serviceVersion: undefined }), true);
    assert.equal(await check({ accepted: false }), false);
    assert.equal(await check({ paymentVersion: "old" }), false);
  }
});

test("payment translations share a single document across repeated admin saves", async (t) => {
  process.argv.push("--demo");
  const { websiteAdmin } =
    await import("../server/modules/services/website.ts");
  const { Content } = await import("../server/modules/operations/models.ts");
  const express = (await import("express")).default;
  let doc;
  t.mock.method(Content.collection, "findOne", async (filter) =>
    filter.service === null ? doc : null,
  );
  t.mock.method(
    Content.collection,
    "findOneAndUpdate",
    async (filter, update) => {
      assert.equal(filter.service, null);
      assert.equal(filter.locale, "en");
      doc ??= { ...filter, paymentTranslations: {} };
      assert.equal(String(filter._id), String(doc._id));
      for (const [key, value] of Object.entries(update.$set)) {
        if (key.startsWith("paymentTranslations."))
          doc.paymentTranslations[key.split(".")[1]] = value;
        else doc[key] = value;
      }
      return doc;
    },
  );
  const server = express()
    .use(express.json(), websiteAdmin)
    .listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  for (const [locale, terms] of [
    ["en", "One"],
    ["hi", "Two"],
    ["en", "Updated"],
  ]) {
    const res = await fetch(
      "http://127.0.0.1:" + server.address().port + "/service-content/payment",
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "terms",
          locale,
          terms,
          termsActive: true,
        }),
      },
    );
    assert.equal(res.status, 200);
    const { content } = await res.json();
    assert.equal(content.terms, terms);
    assert.equal(content.service, "payment");
  }
  assert.deepEqual(doc.paymentTranslations, { en: "Updated", hi: "Two" });
});
