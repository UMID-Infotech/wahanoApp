import test from "node:test";
import assert from "node:assert/strict";
import { tsImport } from "tsx/esm/api";

const {
  configuration,
  actionFor,
  externalProduct,
  registry,
  bannerDestination,
} = await tsImport("../server/modules/services/registry.ts", import.meta.url);

const live = { isActive: true, purchaseEnabled: true, comingSoon: false };
const safar = { ...live, code: "SAFAR_SURAKSHA" };
const review = { ...live, code: "REVIEW_RATING" };
const badge = { ...live, code: "CUSTOM", badgeRequests: true };

test("existing services require no data migration", () => {
  assert.equal(actionFor(safar).key, "lawyered");
  assert.equal(actionFor(review).path, "/driver/subscriptions");
  assert.equal(actionFor(badge).path, "/driver/verification");
  assert.equal(actionFor({ ...live, code: "CUSTOM" }), null);
});

test("changing a public label or slug cannot route a custom offer into Lawyered", () => {
  for (const integration of [
    "lawyered",
    "review",
    "not_registered",
    "https://example.invalid",
  ]) {
    assert.equal(
      configuration({
        code: "CUSTOM",
        slug: "wahano-safar-suraksha",
        name: "Safar Suraksha",
        integration,
        serviceType: "third_party",
      }),
      null,
    );
  }
  assert.equal(configuration({ ...safar, integration: "review" }), null);
  assert.equal(configuration({ ...review, serviceType: "third_party" }), null);
  assert.equal(configuration({ ...review, integration: "none" }), null);
});

test("manual verification requires explicit badge eligibility", () => {
  assert.equal(
    actionFor({ ...badge, badgeRequests: false, integration: "verification" }),
    null,
  );
  assert.equal(
    actionFor({ ...badge, integration: "verification" }).key,
    "verification",
  );
});

test("suspended services never offer an automatic action", () => {
  for (const record of [safar, review, badge]) {
    for (const change of [
      { isActive: false },
      { comingSoon: true },
      { purchaseEnabled: false },
    ])
      assert.equal(actionFor({ ...record, ...change }), null);
  }
});

test("registry keys and reserved codes are unique and destinations are local", () => {
  const codes = registry.flatMap((r) => (r.code ? [r.code] : []));
  assert.equal(new Set(codes).size, codes.length);
  assert.equal(new Set(registry.map((r) => r.key)).size, registry.length);
  for (const entry of registry) assert.match(entry.destination, /^\/[a-z]/);
});

test("existing explicit slug map works, unrelated plans never inherit product 157", () => {
  const env = { "lots247-safar-suraksha": 157 };
  assert.equal(externalProduct({ slug: "lots247-safar-suraksha" }, env), 157);
  assert.equal(externalProduct({ slug: "new-product" }, env), null);
  assert.equal(externalProduct({ slug: "constructor" }, {}), null);
});

test("explicit plan mapping wins and rejects invalid product IDs", () => {
  const mapping = { existing: 157 };
  assert.equal(
    externalProduct({ slug: "existing", providerPlanId: 202 }, mapping),
    202,
  );
  for (const id of [0, -1, 1.2, "157", Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(
      externalProduct({ slug: "existing", providerPlanId: id }, mapping),
      null,
    );
  }
});

test("service saves reject unavailable providers and built-in code impersonation before any database write", async () => {
  const { saveService } = await tsImport(
    "../server/modules/services/serviceController.ts",
    import.meta.url,
  );
  const base = {
    name: "Next service",
    code: "NEXT",
    slug: "next",
    displayOrder: 4,
    isActive: true,
    purchaseEnabled: true,
  };
  async function attempt(extra) {
    let status;
    const res = {
      status(code) {
        status = code;
        return this;
      },
      json() {},
    };
    await saveService({ params: {}, body: { ...base, ...extra } }, res);
    return status;
  }
  assert.equal(await attempt({ code: "SAFAR_SURAKSHA" }), 409);
  assert.equal(
    await attempt({ serviceType: "third_party", integration: "lawyered" }),
    400,
  );
  assert.equal(
    await attempt({ serviceType: "third_party", integration: "none" }),
    409,
  );
  assert.equal(
    await attempt({
      serviceType: "wahano",
      integration: "verification",
      badgeRequests: false,
    }),
    400,
  );
});

test("mapped products survive the checkout snapshot and later mapping edits", async () => {
  const { readFile } = await import("node:fs/promises");
  const { compileFunction } = await import("node:vm");
  const ts = (await import("typescript")).default;
  const mongoose = (await import("mongoose")).default;
  const isolated = new mongoose.Mongoose();
  async function model(name) {
    const code = await readFile(
      "server/modules/safar-suraksha/" + name + ".ts",
      "utf8",
    );
    const { outputText } = ts.transpileModule(code, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
      },
    });
    const exports = {};
    compileFunction(outputText, ["require", "exports"])((id) => {
      if (id === "mongoose") return isolated;
      assert.equal(id, "../../config/safarSurakshaCollections.js");
      return {
        collections: { plans: "fixture_plans", applications: "fixture_orders" },
      };
    }, exports);
    return exports.default;
  }
  const Plan = await model("SafarSurakshaPlan");
  const Order = await model("SafarSurakshaApplication");
  const plan = Plan.hydrate({ slug: "value", providerPlanId: 202 });
  const order = new Order({
    plan: { slug: plan.slug, providerPlanId: plan.providerPlanId },
  });
  plan.providerPlanId = 303;
  assert.equal(order.plan.providerPlanId, 202);
  assert.equal(plan.toJSON().providerPlanId, undefined);
});

test("a workflow banner follows only its service and closes when sales pause", () => {
  assert.equal(
    bannerDestination("/@service-action", review),
    "/driver/subscriptions",
  );
  assert.equal(bannerDestination("/@service-action", undefined), null);
  assert.equal(
    bannerDestination("/@service-action", { ...safar, purchaseEnabled: false }),
    null,
  );
  assert.equal(bannerDestination("/about", safar), "/about");
  assert.equal(bannerDestination("", review), "");
});
