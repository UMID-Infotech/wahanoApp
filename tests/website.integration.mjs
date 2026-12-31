// Run with a local MongoDB and node --import tsx --test tests/website.integration.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("website content, visibility, pricing, purchase controls and history", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  process.env.WAHANO_EMAIL_ENABLED = "false";
  process.env.WAHANO_ALLOW_LOCAL_PASSWORD_RESET_EMAIL = "false";
  process.env.TWOFACTOR_OTP_ENABLED = "false";
  const db = "website_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db, {
    serverSelectionTimeoutMS: 3000,
  });
  t.after(async () => {
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const { default: auth } =
    await import("../server/modules/auth/authRoutes.ts");
  const { default: admin } =
    await import("../server/modules/admin/adminRoutes.ts");
  const { default: User } = await import("../server/modules/users/User.ts");
  const { publicWebsite } =
    await import("../server/modules/services/website.ts");
  const { default: orders } =
    await import("../server/modules/safar-suraksha/safarSurakshaApplicationRoutes.ts");
  const { default: plans } =
    await import("../server/modules/safar-suraksha/safarSurakshaPlanRoutes.ts");
  const { listServices } =
    await import("../server/modules/services/serviceController.ts");
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/admin", admin)
    .use("/website", publicWebsite)
    .get("/services", listServices())
    .use("/plans", plans)
    .use("/orders", orders)
    .listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const password = randomUUID(),
    phone = "9000000001",
    email = "driver@example.test";
  const actor = await User.create({
    name: "Test Admin",
    email: "admin@example.test",
    password,
    role: "admin",
    phone: "9000000002",
  });
  await User.create({
    name: "Test Driver",
    email,
    password,
    role: "driver",
    phone,
  });
  async function request(
    path,
    method = "GET",
    body,
    cookie = "",
    expected = 200,
  ) {
    const res = await fetch(
      "http://127.0.0.1:" + server.address().port + path,
      {
        method,
        body: JSON.stringify(body),
        headers: { "Content-Type": "application/json", cookie },
      },
    );
    const data = await res.json();
    assert.equal(res.status, expected, path + " " + data.message);
    return { ...data, cookie: res.headers.get("set-cookie")?.split(";")[0] };
  }
  const adminCookie = (
    await request("/auth/login", "POST", { email: actor.email, password })
  ).cookie;
  assert.equal((await request("/website/sections")).sections, null);
  const sectionText = {
    en: "Test content",
    hi: "Test content",
    hinglish: "Test content",
  };
  const sections = {
    footerDescription: sectionText,
    callbackTitle: sectionText,
    callbackDescription: sectionText,
    callbackEyebrow: sectionText,
    benefits: [
      { icon: "shield", title: sectionText, description: sectionText },
    ],
  };
  await request("/admin/website-sections", "PUT", { sections }, adminCookie);
  assert.deepEqual((await request("/website/sections")).sections, sections);
  const login = async () =>
    (await request("/auth/login-mobile", "POST", { phone, password })).cookie;
  const old = await login();
  const { default: Service, initializeServiceCatalog } =
    await import("../server/modules/services/Service.ts");
  const { ensureServices, baseline } = await import("./service-fixtures.mjs");
  await baseline();
  const { default: Plan } =
    await import("../server/modules/safar-suraksha/SafarSurakshaPlan.ts");
  const { default: Application } =
    await import("../server/modules/safar-suraksha/SafarSurakshaApplication.ts");
  const { Banner } = await import("../server/modules/operations/models.ts");
  await t.test(
    "empty or deleted service catalog stays empty until explicit owner creation",
    async () => {
      await initializeServiceCatalog();
      const catalog = "/admin/services";
      const initial = await request(catalog, "GET", undefined, adminCookie);
      assert.deepEqual(initial.services, []);
      assert.equal(initial.builtInTemplates, undefined);
      const safar = {
        code: "SAFAR_SURAKSHA",
        slug: "wahano-safar-suraksha",
        name: "Wahano Safar Suraksha",
        serviceType: "third_party",
        displayOrder: 1,
      };
      const review = {
        code: "REVIEW_RATING",
        slug: "wahano-review-rating",
        name: "Wahano Review & Rating",
        serviceType: "wahano",
        displayOrder: 2,
      };
      const input = (service) => ({ ...service, isActive: false });
      const { service: first } = await request(
        catalog,
        "POST",
        input(safar),
        adminCookie,
        201,
      );
      const { service: second } = await request(
        catalog,
        "POST",
        input(review),
        adminCookie,
        201,
      );
      assert.equal(first.integration, "lawyered");
      assert.equal(second.integration, "subscription");
      assert.equal(second.isActive, false);
      assert.equal(second.purchaseEnabled, false);
      await request(catalog, "POST", input(review), adminCookie, 409);
      // Explicit deletion in this disposable fixture only, simulating the reported issue.
      await Service.deleteOne({ _id: second._id });
      await initializeServiceCatalog();
      const after = await request(catalog, "GET", undefined, adminCookie);
      assert.deepEqual(
        after.services.map((s) => s._id),
        [first._id],
      );
      assert.equal(after.builtInTemplates, undefined);
      assert.equal((await Service.findById(first._id)).isActive, false);
      assert.equal(await Service.findOne({ code: "REVIEW_RATING" }), null);
      assert.deepEqual((await request("/services")).services, []);
      // Clean only the temporary master created by this test before existing fixture setup.
      await Service.deleteOne({ _id: first._id });
    },
  );
  await ensureServices();
  const service = await Service.findOne({ code: "SAFAR_SURAKSHA" });
  const edit = "/admin/services/" + service.id;
  const data = service.toObject();
  const { Content } = await import("../server/modules/operations/models.ts");
  const legacy = await Content.create({
    service: service.id,
    locale: "hi",
    terms: "Historical wording",
  });
  const url = "/admin/global-terms";
  const first = {
    baseVersion: 0,
    en: "Global policy",
    hi: "परीक्षण की शर्तें",
    hinglish: "",
  };
  assert.equal((await request("/website/terms")).current, null);
  await request(url, "PUT", first, old, 403);
  await request(url, "PUT", { ...first, en: " " }, adminCookie, 400);
  await request(url, "PUT", first, adminCookie, 201);
  await t.test(
    "global terms retain immutable history and preserve old service records",
    async () => {
      await request(url, "PUT", first, adminCookie, 409);
      const second = { ...first, baseVersion: 1, en: "Revised policy" };
      await request(url, "PUT", second, adminCookie, 201);
      const { history } = await request(url, "GET", undefined, adminCookie);
      assert.deepEqual(
        history.map((x) => x._id),
        [2, 1],
      );
      assert.equal(history[1].en, first.en);
      const { current } = await request("/website/terms");
      assert.equal(current._id, 2);
      assert.equal(current.en, second.en);
      assert.equal(current.hi, first.hi);
      assert.equal(current.publishedBy, undefined);
      assert.equal(
        (await Content.findById(legacy._id)).terms,
        "Historical wording",
      );
      assert.equal((await request("/website")).content[0].terms, undefined);
      for (const route of ["/orders", "/orders/payment-order"]) {
        await request(route, "POST", {}, "", 412);
        await request(
          route,
          "POST",
          { termsAcceptance: { accepted: true, version: 1, locale: "en" } },
          "",
          412,
        );
      }
    },
  );
  const b = {
    service: service._id,
    active: true,
    title: "Details",
    image: "/image.png",
    order: 1,
  };
  await Banner.create([
    b,
    { ...b, active: false },
    { ...b, endsAt: new Date(1) },
    { ...b, startsAt: new Date(Date.now() + 86400000) },
  ]);
  assert.equal((await request("/website")).banners.length, 1);
  // Legacy banners are read-only; home slider editing now belongs to plan content.
  // Verify public filtering instead of calling the retired banner editor endpoint.
  for (const link of [
    "javascript:alert(1)",
    "//external.test",
    "/\\external.test",
    "http://external.test",
  ])
    await Banner.create({ ...b, link });
  assert.equal((await request("/website")).banners.length, 1);
  await Banner.create({ ...b, link: "/services/test" });
  assert.equal((await request("/website")).banners.length, 2);
  await request(edit, "PUT", { ...data, slug: "new-url" }, adminCookie, 409);
  const custom = (
    await request(
      "/admin/services",
      "POST",
      {
        code: "CUSTOM",
        serviceType: "wahano",
        name: "Custom",
        slug: "custom",
        displayOrder: 3,
        isActive: true,
        pricePaise: 199900,
        costPaise: 30000,
        validityDays: 90,
        gstPercent: 18,
      },
      adminCookie,
      201,
    )
  ).service;
  assert.equal(custom.costPaise, 30000);
  const visible = (await request("/website")).services.find(
    (s) => s.code === "CUSTOM",
  );
  assert.equal(visible.costPaise, undefined);
  assert.equal(visible.pricePaise, 199900);
  await Content.create({
    service: custom._id,
    locale: "en",
    terms: "Legacy custom service",
  });
  await request(
    "/admin/services/" + custom._id,
    "DELETE",
    undefined,
    adminCookie,
    400,
  );
  async function updateService(id, changes, expected = 200) {
    const current = await Service.findById(id).select(
      "+costPaise +externalServiceId",
    );
    return request(
      "/admin/services/" + id,
      "PUT",
      { ...current.toObject(), ...changes },
      adminCookie,
      expected,
    );
  }
  await updateService(custom._id, { isActive: false });
  await t.test(
    "custom identifiers can be edited without changing linked records",
    async () => {
      await updateService(service.id, { code: "OTHER" }, 409);
      await updateService(custom._id, { code: "REVIEW_RATING" }, 409);
      await updateService(custom._id, { slug: data.slug }, 409);
      const next = { code: "CUSTOM_EDIT", slug: "custom-edit" };
      const updated = (await updateService(custom._id, next)).service;
      assert.equal(updated.code, next.code);
      assert.equal(updated.slug, next.slug);
      assert.equal(updated._id, custom._id);
      await updateService(custom._id, { code: custom.code, slug: custom.slug });
    },
  );
  await t.test(
    "Service pricing history, badge exclusivity and protected plan fields",
    async () => {
      const original = await Service.findById(custom._id).select("+costPaise");
      const changed = await updateService(custom._id, {
        costPaise: 0,
        badgeRequests: true,
      });
      assert.equal(changed.service.costPaise, 0);
      await request(
        "/admin/services/" + custom._id,
        "PUT",
        { ...original.toObject(), costPaise: 123 },
        adminCookie,
        409,
      );
      await updateService(service.id, { badgeRequests: true }, 400);
      await updateService(service.id, { pricePaise: 100 }, 400);
      await request(
        "/admin/services",
        "POST",
        {
          code: "OTHER_BADGE",
          slug: "other-badge",
          name: "Other badge",
          serviceType: "wahano",
          displayOrder: 4,
          isActive: false,
          badgeRequests: true,
        },
        adminCookie,
        409,
      );
      const log = "/admin/price-history/services/" + custom._id;
      await request(log, "GET", undefined, old, 403);
      const entry = (await request(log, "GET", undefined, adminCookie))
        .history[0];
      assert.equal(entry.before.costPaise, 30000);
      assert.equal(entry.after.costPaise, 0);
      assert.equal(entry.identity, actor.email);
      await updateService(custom._id, { badgeRequests: false });
    },
  );
  const local = (en) => ({ en, hi: en, hinglish: en });
  const p = await Plan.create({
    slug: "demo-cover",
    provider: { name: "Demo" },
    providerPlanId: 157, // Synthetic local fixture, no provider call in demo mode.
    name: local("Demo cover"),
    summary: local("Driver assistance"),
    tagline: local("Road support"),
    audience: local("Drivers"),
    price: { amount: 0, gstPercent: 18 },
    validityDays: 84,
    purchaseCostPaise: 9000,
    image: { card: "/favicon.png" },
    highlights: [{ icon: "shield", text: local("Assistance") }],
    benefits: [],
    ctas: {
      explore: { label: local("Explore") },
      purchase: { label: local("Buy") },
    },
  });
  assert.equal((await request("/plans")).plans[0].purchaseCostPaise, undefined);
  assert.equal(
    (await request("/plans/demo-cover")).plan.purchaseCostPaise,
    undefined,
  );
  assert.equal(
    (
      await request(
        "/admin/safar-suraksha/plans/" + p.id,
        "GET",
        undefined,
        adminCookie,
      )
    ).plan.purchaseCostPaise,
    9000,
  );
  const order = {
    termsAcceptance: { accepted: true, version: 2, locale: "en" },
    planId: p.id,
    driver: {
      firstName: "Test",
      lastName: "Driver",
      phone,
      email,
      businessName: "Test Transport",
      businessType: "individual",
    },
  };
  for (const flag of [
    { webVisible: false },
    { comingSoon: true },
    { purchaseEnabled: false },
    { isActive: false },
  ]) {
    await updateService(service.id, {
      webVisible: true,
      comingSoon: false,
      purchaseEnabled: true,
      isActive: true,
      ...flag,
    });
    for (const route of ["/orders", "/orders/payment-order"])
      assert.match(
        (await request(route, "POST", order, "", 400)).message,
        /unavailable/,
      );
    if (flag.webVisible === false) {
      assert.equal((await request("/plans")).plans.length, 0);
      assert.equal((await request("/website")).content.length, 0);
      assert.equal(
        (await request("/website?channel=mobile")).content.length,
        1,
      );
    }
  }
  await updateService(service.id, {
    webVisible: true,
    comingSoon: false,
    purchaseEnabled: true,
    isActive: true,
  });
  const result = await request("/orders", "POST", order, "", 201);
  assert.ok(!JSON.stringify(result).includes("purchaseCostPaise"));
  await t.test(
    "Safar master pricing uses the existing plan identity and preserves legacy terms",
    async () => {
      const path = "/admin/safar-suraksha/plans/" + p.id;
      // Reproduce the legacy production shape after creating the historical sale.
      await Plan.updateOne(
        { _id: p.id },
        {
          $unset: { validityDays: 1 },
          $set: { "price.isPlaceholder": true },
        },
      );
      const legacy = await Plan.findById(p.id);
      assert.equal(legacy.validityDays, undefined);
      assert.equal(legacy.price.isPlaceholder, true);
      const catalogue =
        "/services?channel=mobile&include=plans&slug=wahano-safar-suraksha";
      const before = (await request(catalogue)).services[0].plans[0];
      assert.equal(before.price.isPlaceholder, true);
      assert.equal(before.validityDays ?? null, null);
      const body = {
        pricePaise: 20000,
        costPaise: 8000,
        gstPercent: 18,
        validityDays: 5,
        updatedAt: legacy.updatedAt,
      };
      await request(path + "/pricing", "PATCH", body, old, 403);
      await request(
        path + "/pricing",
        "PATCH",
        { ...body, costPaise: -1 },
        adminCookie,
        400,
      );
      await request(
        path + "/pricing",
        "PATCH",
        { ...body, confirmFinalPrice: true },
        adminCookie,
        409,
      );
      const confirmed = await updateService(service.id, {
        pricePaise: body.pricePaise,
        costPaise: body.costPaise,
        gstPercent: body.gstPercent,
        validityDays: body.validityDays,
      });
      assert.equal(String(confirmed.service.commercePlanId), p.id);
      assert.equal(confirmed.service.pricePaise, 20000);
      assert.equal(confirmed.service.costPaise, 8000);
      assert.equal(confirmed.service.validityDays, 5);
      const saved = (await request(path, "GET", undefined, adminCookie)).plan;
      // The old technical plan and its original purchase terms are not rewritten.
      assert.equal(saved.price.totalAmount, 0);
      assert.equal(saved.purchaseCostPaise, 9000);
      assert.equal(saved.validityDays, undefined);
      assert.equal(saved.name.en, "Demo cover");
      const published = (await request(catalogue)).services[0].plans[0];
      assert.equal(published.price.isPlaceholder, false);
      assert.equal(published.price.totalAmount, 236);
      assert.equal(published.validityDays, 5);
      assert.equal(published.purchaseCostPaise, undefined);
      const entry = (
        await request(
          "/admin/price-history/services/" + service.id,
          "GET",
          undefined,
          adminCookie,
        )
      ).history[0];
      assert.equal(entry.before.costPaise, undefined);
      assert.equal(entry.after.costPaise, 8000);
      assert.equal(
        (await request("/plans/demo-cover")).plan.purchaseCostPaise,
        undefined,
      );
    },
  );
  const sale = await Application.findOne().select("+plan.purchaseCostPaise");
  assert.equal(sale.plan.purchaseCostPaise, 9000);
  assert.equal(sale.plan.validityDays, 84);
  const prices = "/admin/review-prices";
  await t.test(
    "first inline subscription requires explicit commercial terms",
    async () => {
      assert.deepEqual(
        (await request(prices, "GET", undefined, adminCookie)).plans,
        [],
      );
      const draft = {
        name: "Review 30",
        days: 30,
        pricePaise: 10000,
        costPaise: 5000,
        gstPercent: 18,
        active: false,
      };
      for (const key of [
        "days",
        "pricePaise",
        "costPaise",
        "gstPercent",
        "active",
      ]) {
        const invalid = { ...draft };
        delete invalid[key];
        await request(prices, "POST", invalid, adminCookie, 400);
      }
      assert.deepEqual(
        (await request(prices, "GET", undefined, adminCookie)).plans,
        [],
      );
      const { plan } = await request(prices, "POST", draft, adminCookie, 201);
      const [persisted] = (await request(prices, "GET", undefined, adminCookie))
        .plans;
      assert.equal(persisted._id, plan._id);
      assert.equal(persisted.active, false);
      assert.equal(persisted.days, 30);
      assert.equal(persisted.pricePaise, 10000);
      assert.equal(persisted.costPaise, 5000);
      assert.equal(persisted.gstPercent, 18);
      assert.equal(
        (await Service.findOne({ code: "REVIEW_RATING" })).isActive,
        false,
      );
      await request(
        prices + "/" + plan._id,
        "PUT",
        {
          ...draft,
          active: true,
          updatedAt: persisted.updatedAt,
        },
        adminCookie,
      );
    },
  );
  for (const days of [180])
    await request(
      prices,
      "POST",
      {
        name: "Review " + days,
        days,
        pricePaise: 10000,
        costPaise: 5000,
        gstPercent: 18,
        active: true,
      },
      adminCookie,
      201,
    );
  assert.deepEqual(
    (await request(prices, "GET", undefined, adminCookie)).plans.map(
      (p) => p.days,
    ),
    [30, 180],
  );
  await t.test(
    "Review plan update only changes the selected duration and rejects stale pricing",
    async () => {
      const [one, two] = (await request(prices, "GET", undefined, adminCookie))
        .plans;
      const input = { ...two, pricePaise: 12400, costPaise: 3000, days: 181 };
      await request(prices + "/" + two._id, "PUT", input, adminCookie);
      await request(prices + "/" + two._id, "PUT", input, adminCookie, 409);
      const saved = (await request(prices, "GET", undefined, adminCookie))
        .plans;
      assert.equal(saved[0].pricePaise, one.pricePaise);
      assert.equal(saved[1].pricePaise, 12400);
      assert.equal(saved[1].days, 181);
    },
  );
  await t.test(
    "Review pricing configuration does not activate the service and public tiers follow visibility",
    async () => {
      const reviewService = await Service.findOne({ code: "REVIEW_RATING" });
      assert.equal(reviewService.isActive, false);
      const url =
        "/services?channel=mobile&include=plans&slug=wahano-review-rating";
      assert.deepEqual((await request(url)).services, []);
      // Isolated local test database only.
      await Service.updateOne({ _id: reviewService._id }, { isActive: true });
      const result = (await request(url)).services[0];
      assert.equal(result.reviewPlans.length, 2);
      assert.equal(result.reviewPlans[1].validityDays, 181);
      assert.equal(result.reviewPlans[1].totalAmount, 146.32);
      assert.ok(!JSON.stringify(result.reviewPlans).includes("costPaise"));
      await Service.updateOne(
        { _id: reviewService._id },
        { mobileVisible: false },
      );
      assert.deepEqual((await request(url)).services, []);
      await Service.updateOne(
        { _id: reviewService._id },
        { isActive: false, mobileVisible: true },
      );
    },
  );
  await request(prices, "GET", undefined, old, 403);
  assert.equal((await request("/plans")).plans.length, 1);
});
