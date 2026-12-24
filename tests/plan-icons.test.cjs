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
