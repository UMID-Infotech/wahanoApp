import test from "node:test";
import assert from "node:assert/strict";
import {
  publicOffers,
  publicReviewRates,
} from "../server/modules/services/publicOffers.ts";
import { planCards } from "../apps/mobile/src/utils/planDetails.ts";
import { getCardGradient } from "../packages/theme/cards.ts";

test("mobile plans respect service identity, status and independent channel visibility", () => {
  const service = {
    _id: "s",
    code: "SAFAR_SURAKSHA",
    isActive: true,
    webVisible: false,
    mobileVisible: true,
    comingSoon: false,
  };
  const plan = { serviceId: "s", serviceCode: service.code, status: "active" };
  const legacy = { status: "active" };
  const plans = [
    plan,
    legacy,
    { ...plan, status: "inactive" },
    { ...plan, serviceCode: "OTHER" },
    { ...plan, serviceId: "wrong" },
  ];
  assert.deepEqual(publicOffers(service, plans, "mobile"), [plan, legacy]);
  assert.deepEqual(publicOffers(service, plans), []);
  for (const flags of [
    { mobileVisible: false },
    { isActive: false },
    { comingSoon: true },
  ])
    assert.deepEqual(
      publicOffers({ ...service, ...flags }, plans, "mobile"),
      [],
    );
  assert.deepEqual(
    publicOffers({ ...service, code: "OTHER" }, [legacy], "mobile"),
    [],
  );
});
test("banner flags partition highlights without duplication, preserving order and icons", () => {
  const icon = "https://example.org/icon.png";
  const highlights = Array.from({ length: 6 }, (_, i) => ({
    text: { en: String(i) },
    showOnBanner: i === 1 || i === 4,
    icon,
  }));
  const result = planCards(
    { highlights, benefits: [{ id: "b", title: { en: "Cover" }, icon }] },
    (t) => t.en,
  );
  assert.deepEqual(
    result.banner.map((i) => i.title),
    ["1", "4"],
  );
  assert.deepEqual(
    result.features.map((i) => i.title),
    ["0", "2", "3", "5"],
  );
  assert.equal(result.benefits[0].iconUri, icon);
  assert.deepEqual(
    planCards(undefined, () => ""),
    { banner: [], features: [], benefits: [] },
  );
  assert.equal(getCardGradient(3), getCardGradient(0));
});

test("review subscription prices use canonical active tiers, without cost or inactive service leakage", () => {
  const service = {
    _id: "s",
    code: "REVIEW_RATING",
    isActive: true,
    webVisible: true,
    mobileVisible: true,
    comingSoon: false,
  };
  const rate = {
    _id: "r",
    service: "s",
    name: "Monthly",
    days: 30,
    pricePaise: 199900,
    gstPercent: 18,
    costPaise: 70000,
    active: true,
  };
  const rates = [
    rate,
    { ...rate, _id: "off", active: false },
    { ...rate, _id: "other", service: "wrong" },
  ];
  assert.deepEqual(publicReviewRates(service, rates, "mobile"), [
    {
      id: "r",
      name: "Monthly",
      validityDays: 30,
      totalAmount: 2358.82,
      gstPercent: 18,
    },
  ]);
  assert.deepEqual(
    publicReviewRates({ ...service, isActive: false }, rates, "web"),
    [],
  );
  assert.deepEqual(
    publicReviewRates({ ...service, mobileVisible: false }, rates, "mobile"),
    [],
  );
  assert.deepEqual(
    publicReviewRates({ ...service, comingSoon: true }, rates, "web"),
    [],
  );
});

test("Review content is independent of technical rate identity; generic service price comes from master", async () => {
  const { safarCommercial } =
    await import("../server/modules/services/publicOffers.ts");
  const review = {
    _id: "s",
    code: "REVIEW_RATING",
    commercePlanId: "rate",
    isActive: true,
    webVisible: true,
    mobileVisible: true,
    pricePaise: 50000,
    gstPercent: 18,
    validityDays: 365,
  };
  const content = {
    _id: "content",
    serviceId: "s",
    serviceCode: "REVIEW_RATING",
    status: "active",
    price: { amount: 1, totalAmount: 1 },
    validityDays: 7,
  };
  assert.deepEqual(publicOffers(review, [content], "mobile"), [content]);
  const generic = { ...review, code: "CHALLAN_PAY", commercePlanId: undefined };
  assert.equal(safarCommercial(generic, content).price.totalAmount, 590);
  assert.equal(safarCommercial(generic, content).validityDays, 365);
  assert.equal(content.price.amount, 1);
  assert.equal(
    safarCommercial({ ...generic, pricePaise: undefined }, content).price
      .isPlaceholder,
    true,
  );
  assert.equal(
    safarCommercial({ ...generic, pricePaise: undefined }, content).price
      .totalAmount,
    undefined,
  );
});
