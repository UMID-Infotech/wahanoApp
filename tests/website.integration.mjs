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
  const login = async () =>
    (await request("/auth/login-mobile", "POST", { phone, password })).cookie;
  const old = await login();
  const { default: Service, ensureServices } =
    await import("../server/modules/services/Service.ts");
  const { default: Plan } =
    await import("../server/modules/safar-suraksha/SafarSurakshaPlan.ts");
  const { default: Application } =
    await import("../server/modules/safar-suraksha/SafarSurakshaApplication.ts");
  const { Banner } = await import("../server/modules/operations/models.ts");
  await ensureServices();
  const service = await Service.findOne({ code: "SAFAR_SURAKSHA" });
  const edit = "/admin/services/" + service.id;
  const data = service.toObject();
  const url = "/admin/service-content/" + service.id;
  const terms = { section: "terms", locale: "hi", terms: "परीक्षण की शर्तें" };
  await request(url, "PUT", terms, old, 403);
  await request(url, "PUT", terms, adminCookie);
  await request(
    url,
    "PUT",
    {
      section: "instructions",
      locale: "hi",
      promotion: "Offer",
      features: ["Support"],
      benefits: [],
      instructions: "Read this",
    },
    adminCookie,
  );
  assert.equal((await request("/website")).content[0].terms, terms.terms);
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
  const banner = await Banner.findOne({ active: true });
  const payload = {
    service: service.id,
    title: "Sale",
    order: "1",
    active: "true",
    placement: "home",
    cta: "View details",
  };
  const dest = "/admin/banners/" + banner.id;
  for (const link of [
    "javascript:alert(1)",
    "//external.test",
    "/\\external.test",
    "http://external.test",
  ])
    await request(dest, "PUT", { ...payload, link }, adminCookie, 400);
  await request(
    dest,
    "PUT",
    {
      ...payload,
      link: "/services/test",
      startsAt: "2026-04-01",
      endsAt: "2026-01-01",
    },
    adminCookie,
    400,
  );
  await request(
    dest,
    "PUT",
    { ...payload, link: "/services/test" },
    adminCookie,
  );
  await request(edit, "PUT", { ...data, slug: "new-url" }, adminCookie, 409);
  const custom = (
    await request(
      "/admin/services",
      "POST",
      {
        code: "CUSTOM",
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
  await request(
    "/admin/service-content/" + custom._id,
    "PUT",
    terms,
    adminCookie,
  );
  await request(
    "/admin/services/" + custom._id,
    "DELETE",
    undefined,
    adminCookie,
    409,
  );
  await request(
    "/admin/services/" + custom._id,
    "PUT",
    { ...custom, isActive: false },
    adminCookie,
  );
  await t.test(
    "custom identifiers can be edited without changing linked records",
    async () => {
      const change = "/admin/services/" + custom._id;
      await request(edit, "PUT", { ...data, code: "OTHER" }, adminCookie, 409);
      await request(
        change,
        "PUT",
        { ...custom, code: "REVIEW_RATING" },
        adminCookie,
        409,
      );
      await request(
        change,
        "PUT",
        { ...custom, slug: data.slug },
        adminCookie,
        409,
      );
      const next = {
        ...custom,
        code: "CUSTOM_EDIT",
        slug: "custom-edit",
        isActive: false,
      };
      const updated = (await request(change, "PUT", next, adminCookie)).service;
      assert.equal(updated.code, next.code);
      assert.equal(updated.slug, next.slug);
      assert.equal(updated._id, custom._id);
      await request(change, "PUT", { ...custom, isActive: false }, adminCookie);
    },
  );
  await t.test(
    "Service pricing history, badge exclusivity and protected plan fields",
    async () => {
      const path = "/admin/services/" + custom._id;
      await request(
        path,
        "PUT",
        { ...custom, costPaise: 0, badgeRequests: true },
        adminCookie,
      );
      await request(
        edit,
        "PUT",
        { ...data, badgeRequests: true },
        adminCookie,
        409,
      );
      await request(
        edit,
        "PUT",
        { ...data, pricePaise: 100 },
        adminCookie,
        400,
      );
      const log = "/admin/price-history/services/" + custom._id;
      await request(log, "GET", undefined, old, 403);
      const entry = (await request(log, "GET", undefined, adminCookie))
        .history[0];
      assert.equal(entry.before.costPaise, 30000);
      assert.equal(entry.after.costPaise, 0);
      assert.equal(entry.identity, actor.email);
      await request(
        path,
        "PUT",
        { ...custom, badgeRequests: false, isActive: false },
        adminCookie,
      );
      await request(edit, "PUT", { ...data, badgeRequests: true }, adminCookie);
      await request(
        edit,
        "PUT",
        { ...data, badgeRequests: false },
        adminCookie,
      );
    },
  );
  const local = (en) => ({ en, hi: en, hinglish: en });
  const p = await Plan.create({
    slug: "demo-cover",
    provider: { name: "Demo" },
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
    await request(edit, "PUT", { ...data, ...flag }, adminCookie);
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
  await request(edit, "PUT", data, adminCookie);
  const result = await request("/orders", "POST", order, "", 201);
  assert.ok(!JSON.stringify(result).includes("purchaseCostPaise"));
  await t.test(
    "Safar pricing changes use the existing plan, validate version and recalculate GST",
    async () => {
      const path = "/admin/safar-suraksha/plans/" + p.id;
      const body = {
        pricePaise: 20000,
        costPaise: 8000,
        gstPercent: 18,
        validityDays: 5,
        updatedAt: p.updatedAt,
      };
      await request(path + "/pricing", "PATCH", body, old, 403);
      await request(
        path + "/pricing",
        "PATCH",
        { ...body, costPaise: -1 },
        adminCookie,
        400,
      );
      const confirmed = await request(
        path + "/pricing",
        "PATCH",
        { ...body, confirmFinalPrice: true },
        adminCookie,
      );
      assert.equal(confirmed.plan.price.totalAmount, 236);
      assert.equal(confirmed.plan.price.isPlaceholder, false);
      assert.equal(confirmed.plan.purchaseCostPaise, 8000);
      assert.equal(confirmed.plan.validityDays, 5);
      await request(path + "/pricing", "PATCH", body, adminCookie, 409);
      const saved = (await request(path, "GET", undefined, adminCookie)).plan;
      assert.equal(saved.price.totalAmount, 236);
      assert.equal(saved.purchaseCostPaise, 8000);
      assert.equal(saved.validityDays, 5);
      assert.equal(saved.name.en, "Demo cover");
      const entry = (
        await request(
          "/admin/price-history/plans/" + p.id,
          "GET",
          undefined,
          adminCookie,
        )
      ).history[0];
      assert.equal(entry.before.costPaise, 9000);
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
  for (const days of [30, 180])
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
