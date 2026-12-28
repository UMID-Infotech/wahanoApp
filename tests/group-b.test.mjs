import test from "node:test";
import assert from "node:assert/strict";
import { publicOffers } from "../server/modules/services/publicOffers.ts";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const code = buildSync({
  stdin: {
    contents: `
export * from './apps/web/src/features/website/HomepageServices'
export {SafarSurakshaLanguageContext as Language} from './apps/web/src/features/website/safar-suraksha/i18n/SafarSurakshaLanguageContext'
`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: "cjs",
  platform: "node",
  external: ["react", "@tanstack/react-query"],
  define: { "import.meta.env.SSR": "false", "import.meta.env.DEV": "true" },
}).outputFiles[0].text;
const mod = {};
new Function("module", "require", code)(mod, require);
const { slidesFor, HomepageServices, ServiceOffers, Language } = mod.exports;
const { createElement: h } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { QueryClient, QueryClientProvider } = require("@tanstack/react-query");
const name = { en: "Premium" };
const plan = {
  _id: "p",
  slug: "premium",
  name,
  status: "active",
  image: { hero: "desktop.jpg", card: "card.jpg" },
  media: { mobileBanner: "small.jpg" },
  showOnHomepageSlider: true,
  highlights: Array.from({ length: 6 }, () => ({
    showOnBanner: true,
    text: { en: "Highlight" },
  })),
  benefits: [],
  price: { amount: 100 },
  ctas: { explore: { label: name } },
};
const service = {
  _id: "a",
  code: "SAFAR_SURAKSHA",
  name: "Safar",
  slug: "safar",
  isActive: true,
  webVisible: true,
  plans: [plan],
};
function render(services, component = HomepageServices, props = {}) {
  const client = new QueryClient();
  client.setQueryData(["website-service-plans"], services);
  return renderToStaticMarkup(
    h(
      QueryClientProvider,
      { client },
      h(Language.Provider, { value: { language: "en" } }, h(component, props)),
    ),
  );
}
test("legacy plans stay with Safar and conflicting IDs fail closed", () => {
  const b = { ...service, code: "OTHER", _id: "b" };
  const own = { ...plan, serviceCode: "OTHER", serviceId: "b" };
  const all = [
    plan,
    own,
    { ...own, serviceId: "a" },
    { ...own, status: "inactive" },
  ];
  assert.deepEqual(publicOffers(service, all), [plan]);
  assert.deepEqual(publicOffers(b, all), [own]);
  for (const state of [
    { webVisible: false },
    { isActive: false },
    { comingSoon: true },
  ])
    assert.deepEqual(publicOffers({ ...service, ...state }, all), []);
});
test("only opted in active banners, including multiple plans per service", () => {
  const plans = [
    plan,
    { ...plan, slug: "second" },
    { ...plan, showOnHomepageSlider: false },
    { ...plan, status: "inactive" },
    { ...plan, image: {} },
  ];
  assert.deepEqual(
    slidesFor([{ ...service, plans }]).map((x) => x.p.slug),
    ["premium", "second"],
  );
  assert.equal(slidesFor([{ ...service, comingSoon: true }]).length, 0);
});
test("responsive grid, selected highlights, links and non-clickable coming soon cards", () => {
  const html = render([
    service,
    {
      ...service,
      _id: "b",
      slug: "later",
      name: "Later",
      comingSoon: true,
      plans: [],
    },
    { ...service, _id: "c", name: "Hidden", webVisible: false },
  ]);
  assert.match(html, /grid-cols-1.*md:grid-cols-2 lg:grid-cols-4/);
  assert.match(html, /small.jpg/);
  assert.match(html, /href="\/premium"/);
  assert.equal(html.split("Highlight").length - 1, 4);
  assert.match(html, /Coming soon/);
  assert.doesNotMatch(html, /Hidden|href="[^"]*later|Previous/);
});
test("review details link to internal subscriptions only", () => {
  const html = render([], ServiceOffers, {
    service: {
      ...service,
      code: "REVIEW_RATING",
      purchaseEnabled: true,
      reviewPlans: [
        {
          id: "r1",
          name: "Monthly",
          validityDays: 30,
          totalAmount: 118,
          gstPercent: 18,
        },
      ],
    },
  });
  assert.match(html, /driver\/subscriptions/);
  assert.match(html, /Monthly.*30 days.*118/);
  assert.doesNotMatch(html, /href="\/premium"/);
  const empty = render([], ServiceOffers, {
    service: {
      ...service,
      code: "REVIEW_RATING",
      purchaseEnabled: true,
      reviewPlans: [],
    },
  });
  assert.match(empty, /Price unavailable/);
  assert.doesNotMatch(empty, /driver\/subscriptions/);
});
