// Run with a local MongoDB and node --import tsx --test tests/reviews.integration.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("review plans, eligibility, rides, ratings and moderation", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  const db = "reviews_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db, {
    serverSelectionTimeoutMS: 3000,
  });
  t.after(async () => {
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const { GlobalTerms } =
    await import("../server/modules/operations/models.ts");
  await GlobalTerms.create({
    _id: 1,
    en: "Synthetic policy",
    publishedBy: new mongoose.Types.ObjectId(),
  });
  const termsAcceptance = { accepted: true, version: 1, locale: "en" };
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
  const { default: driverRoutes } =
    await import("../server/modules/drivers/driverRoutes.ts");
  const { passengerFeedback } =
    await import("../server/modules/reviews/rides.ts");
  const { publicReviewProfile } =
    await import("../server/modules/reviews/profile.ts");
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/driver", driverRoutes)
    .use("/feedback", passengerFeedback)
    .use("/public-profile", publicReviewProfile)
    .use("/admin", admin)
    .use("/website", publicWebsite)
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
    const data = await res.json().catch(() => ({}));
    assert.equal(res.status, expected, path + " " + data.message);
    return { ...data, cookie: res.headers.get("set-cookie")?.split(";")[0] };
  }
  const adminCookie = (
    await request("/auth/login", "POST", { email: actor.email, password })
  ).cookie;
  const login = async () =>
    (await request("/auth/login-mobile", "POST", { phone, password })).cookie;
  const old = await login();
  const { default: Service } =
    await import("../server/modules/services/Service.ts");
  const { ensureServices } = await import("./service-fixtures.mjs");
  const { baseline } = await import("../server/modules/rules/rules.ts");
  const { Vehicle, Profile } =
    await import("../server/modules/operations/models.ts");
  const { Trial, Subscription, Review, Ride } =
    await import("../server/modules/reviews/models.ts");
  await Promise.all([
    baseline(),
    ensureServices(),
    Trial.init(),
    Review.init(),
    Ride.init(),
  ]);
  await Service.updateOne({ code: "REVIEW_RATING" }, { isActive: true });
  const driver = (await User.findOne({ email })).id;
  const price = "/admin/review-prices",
    list = "/admin/reviews";
  const plan = {
    name: "Test",
    days: 47,
    pricePaise: 7900,
    costPaise: 1000,
    gstPercent: 18,
    active: true,
    features: ["Ride history"],
    benefits: ["Performance"],
  };
  const row = (await request(price, "POST", plan, adminCookie, 201)).plan;
  await Subscription.create({
    driver,
    plan: row._id,
    status: "pending",
    discountPercent: 0,
  });
  await request(
    price + "/" + row._id,
    "PUT",
    { ...plan, days: 67, updatedAt: row.updatedAt },
    adminCookie,
  );
  assert.equal((await Subscription.findOne()).terms.days, 47);
  assert.equal(
    (
      await request(
        price + "/" + row._id + "/history",
        "GET",
        undefined,
        adminCookie,
      )
    ).history.length,
    2,
  );
  await request(list, "GET", undefined, old, 403);
  await request(list + "/default-trial", "POST", { driver }, adminCookie, 400);
  const vehicle = await Vehicle.create({
    driver,
    registration: "TEST13",
    make: "Test",
    category: "Test",
  });
  await Profile.create({
    driver,
    vehicle: vehicle.id,
    status: "approved",
    active: true,
    licence: "TEST13",
    validUntil: new Date(Date.now() + 86400000),
  });
  await request(list + "/default-trial", "POST", { driver }, adminCookie, 201);
  await request(list + "/default-trial", "POST", { driver }, adminCookie, 409);
  const point = { lat: 28, lng: 77, address: "Test" };
  const offer = list + "/quotes/" + driver;
  await request(offer, "PUT", { percent: 101 }, adminCookie, 400);
  await request(offer, "PUT", { percent: 100 }, adminCookie);
  assert.equal(
    (await request(offer + "/" + row._id, "GET", undefined, adminCookie)).total,
    0,
  );
  assert.equal(await Subscription.countDocuments({ status: "active" }), 0);
  const rides = "/driver/rides";
  await Profile.updateOne({ driver }, { status: "pending", active: false });
  const initial = await request(rides, "GET", undefined, old);
  assert.equal(initial.current, null);
  assert.equal(initial.eligibility.canStart, true);
  assert.ok(initial.eligibility.remainingTrialRides > 0);
  const ride = await request(rides, "POST", point, old, 201);
  const restored = await request(rides + "?page=2", "GET", undefined, old);
  assert.equal(restored.current.rideId, ride.rideId);
  assert.equal(restored.current.vehicle, vehicle.id);
  assert.equal(restored.current.start.address, point.address);
  assert.equal(restored.page, 2);
  assert.equal(restored.rides.length, 0);
  assert.equal(restored.current.qrHash, undefined);
  await request(rides, "POST", point, old, 409);
  const link = rides + "/" + ride.rideId + "/feedback-link";
  await request(link, "POST", {}, old, 404);
  await request(link, "POST", {}, adminCookie, 403);
  await request(rides, "POST", { ...point, lat: 100 }, old, 400);
  const end = rides + "/" + ride.rideId + "/end";
  const [a, b] = await Promise.all([
    request(end, "POST", point, old),
    request(end, "POST", point, old),
  ]);
  assert.equal(a.feedbackToken, b.feedbackToken);
  assert.equal((await Trial.findOne()).used, 1);
  const mine = await request(link, "POST", {}, old);
  assert.equal(mine.feedbackToken, a.feedbackToken);
  const qr = await request(
    link,
    "POST",
    { websiteOrigin: "http://192.168.1.8:5173" },
    old,
  );
  assert.equal(
    qr.feedbackUrl,
    "http://192.168.1.8:5173/ride-feedback#" + a.feedbackToken,
  );
  assert.match(qr.qrSvg, /^<svg/);
  assert.match(qr.qrSvg, /<path/);
  assert.doesNotMatch(qr.qrSvg, /<script|https?:\/\/(?!www.w3.org)/i);
  const reopened = await request(
    link,
    "POST",
    { websiteOrigin: "http://192.168.1.8:5173" },
    old,
  );
  assert.equal(reopened.qrSvg, qr.qrSvg);
  await request(
    link,
    "POST",
    { websiteOrigin: "https://invalid.example" },
    old,
    400,
  );
  await request(
    link,
    "POST",
    { websiteOrigin: "http://192.168.1.8:5173/path" },
    old,
    400,
  );
  await request(
    link,
    "POST",
    { websiteOrigin: "http://192.168.1.8:5173" },
    adminCookie,
    403,
  );
  assert.equal((await request(rides, "GET", undefined, old)).current, null);
  const view = await request("/feedback/preview", "POST", mine);
  assert.equal(view.rideId, ride.rideId);
  assert.equal(view.registration, "TEST13");
  await Profile.updateOne({ driver }, { status: "approved", active: true });
  assert.equal(view.driver, "Test Driver");
  assert.equal(view.verified, false);
  const badge = "/admin/driver-directory/" + driver + "/badge";
  await request(
    badge,
    "PATCH",
    { state: "verified", revision: 0 },
    adminCookie,
  );
  assert.equal(
    (await request("/feedback/preview", "POST", mine)).verified,
    true,
  );
  await request(badge, "PATCH", { state: "removed", revision: 1 }, adminCookie);
  assert.equal(
    (await request("/feedback/preview", "POST", mine)).verified,
    false,
  );
  assert.doesNotMatch(
    JSON.stringify(view),
    /qrHash|9000000001|licence|@example/,
  );
  await request(
    "/feedback/preview",
    "POST",
    { feedbackToken: "invalid" },
    "",
    404,
  );
  const rideList = async (status) =>
    request(
      list + "?section=rides&rideId=" + ride.rideId + "&status=" + status,
      "GET",
      undefined,
      adminCookie,
    );
  assert.equal((await rideList("pending")).count, 1);
  const feedback = {
    feedbackToken: a.feedbackToken,
    passengerName: "Synthetic",
    passengerMobile: "9000000009",
    ratings: {
      overall: 4,
      behaviour: 4,
      driving: 3,
      safety: 4,
      punctuality: 5,
      cleanliness: 5,
    },
  };
  const both = await Promise.all(
    [1, 2].map(() =>
      fetch("http://127.0.0.1:" + server.address().port + "/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(feedback),
      }),
    ),
  );
  assert.deepEqual(both.map((r) => r.status).sort(), [201, 409]);
  assert.equal(await Review.countDocuments(), 1);
  await request(link, "POST", {}, old, 409);
  assert.equal(
    (await request("/feedback/preview", "POST", mine)).submitted,
    true,
  );
  assert.equal((await rideList("pending")).count, 0);
  const submitted = await rideList("submitted");
  assert.equal(submitted.count, 1);
  assert.equal(submitted.rows[0].feedback.ratings.overall, 4);
  assert.doesNotMatch(
    JSON.stringify(submitted.rows),
    /qrHash|9000000009|Synthetic/,
  );
  assert.equal(
    (await request(end, "POST", point, old)).feedbackToken,
    undefined,
  );
  assert.equal((await Trial.findOne()).used, 1);
  await request("/feedback", "POST", feedback, "", 409);
  const result = await request(
    list + "?rating=4&driver=" + driver,
    "GET",
    undefined,
    adminCookie,
  );
  assert.equal(result.scores.overall, 4);
  assert.equal(result.rows[0].passengerMobile, undefined);
  const path = list + "/" + result.rows[0]._id;
  assert.equal(
    (await request(path, "GET", undefined, adminCookie)).passengerMobile,
    feedback.passengerMobile,
  );
  // Publication needs only time, not a moderator. The QR is already consumed.
  const auto = await Review.findById(result.rows[0]._id);
  assert.equal(auto.status, "verified");
  assert.equal(auto.verifiedBy, undefined);
  assert.equal(+auto.visibleAt - +auto.submittedAt, 30 * 60 * 1000);
  const owner = () => request("/driver/review-profile", "GET", undefined, old);
  const ownerBefore = await owner();
  assert.equal(ownerBefore.total, 0);
  const publicPath = "/public-profile/" + ownerBefore.publicCode;
  assert.equal((await request(publicPath)).total, 0);
  await Review.updateOne(
    { _id: auto._id },
    { $set: { visibleAt: new Date(0) } },
  );
  assert.equal((await owner()).total, 1);
  assert.equal((await request(publicPath)).total, 1);
  assert.equal(
    (await request(rides, "GET", undefined, old)).rides[0].ratings.overall,
    4,
  );
  // Rewind only the visibility timestamp for the existing delay/moderation checks.
  await Review.updateOne(
    { _id: auto._id },
    { $set: { visibleAt: auto.visibleAt } },
  );
  for (const section of ["reviews", "rides", "subscriptions", "trials"]) {
    for (const term of ["test driv", "000000001"]) {
      const matched = await request(
        list + "?" + new URLSearchParams({ section, driverSearch: term }),
        "GET",
        undefined,
        adminCookie,
      );
      assert.equal(matched.count, 1);
      assert.equal(matched.drivers[0].phone, phone);
    }
    const absent = await request(
      list + "?" + new URLSearchParams({ section, driverSearch: ".*" }),
      "GET",
      undefined,
      adminCookie,
    );
    assert.equal(absent.count, 0);
    assert.equal(absent.drivers.length, 0);
  }
  await request(
    list + "?driverSearch=" + "x".repeat(101),
    "GET",
    undefined,
    adminCookie,
    400,
  );
  const decision = {
    status: "verified",
    version: 0,
    flagged: false,
    internalRemarks: "Private",
  };
  await request(path, "PATCH", decision, adminCookie);
  await request(path, "PATCH", decision, adminCookie, 409);
  const history = async () =>
    (await request(rides, "GET", undefined, old)).rides[0];
  assert.equal((await history()).submitted, true);
  assert.equal((await history()).reviewVisible, false);
  assert.equal((await history()).ratings, undefined);
  await Review.updateOne({}, { visibleAt: new Date(0) });
  assert.equal((await history()).ratings.overall, 4);
  assert.equal((await history()).reviewVisible, true);
  assert.doesNotMatch(
    JSON.stringify(await history()),
    /Private|Synthetic|9000000009|qrHash/,
  );
  for (const section of ["subscriptions", "trials", "rides"])
    assert.equal(
      (
        await request(
          list + "?section=" + section,
          "GET",
          undefined,
          adminCookie,
        )
      ).count,
      1,
    );
  const second = await request(rides, "POST", point, old, 201);
  const secondEnd = await request(
    rides + "/" + second.rideId + "/end",
    "POST",
    point,
    old,
  );
  assert.notEqual(secondEnd.feedbackToken, mine.feedbackToken);
  const secondQr = await request(
    rides + "/" + second.rideId + "/feedback-link",
    "POST",
    { websiteOrigin: "http://192.168.1.8:5173" },
    old,
  );
  assert.notEqual(secondQr.qrSvg, qr.qrSvg);
  assert.equal(
    (await request("/feedback/preview", "POST", secondEnd)).rideId,
    second.rideId,
  );
  await request(
    "/feedback",
    "POST",
    { ...feedback, feedbackToken: secondEnd.feedbackToken },
    "",
    409,
  );
  assert.equal((await Trial.findOne()).used, 2);
  await t.test(
    "Sub-Admin assignments, privacy, permission dependencies and session revocation",
    async () => {
      const staff = await User.create({
        role: "driver",
        name: "Review staff",
        email: "reviews@example.test",
        password,
      });
      const staffPath = "/admin/users/" + staff.id;
      const assign = (reviewPermissions, status = 200) =>
        request(
          staffPath,
          "PUT",
          {
            name: staff.name,
            email: staff.email,
            status: "active",
            role: "sub_admin",
            reviewPermissions,
          },
          adminCookie,
          status,
        );
      const signIn = async () =>
        (await request("/auth/login", "POST", { email: staff.email, password }))
          .cookie;
      await assign(["moderate"], 400);
      await assign(["reviews", "unknown"], 400);
      await assign(["reviews"]);
      const viewer = await signIn();
      assert.deepEqual(
        (await request("/auth/me", "GET", undefined, viewer)).user
          .reviewPermissions,
        ["reviews"],
      );
      const safeSearch = await request(
        list + "?driverSearch=000000001",
        "GET",
        undefined,
        viewer,
      );
      assert.equal(safeSearch.count, 1);
      assert.equal(safeSearch.drivers[0].phone, "••••••0001");
      const rows = (await request(list, "GET", undefined, viewer)).rows;
      assert.equal(rows.length, 1);
      assert.doesNotMatch(
        JSON.stringify(rows),
        /Private|Synthetic|9000000009|passengerMobile/,
      );
      for (const endpoint of [
        path,
        price,
        list + "?section=rides",
        list + "?section=subscriptions",
        list + "?section=trials",
        offer,
        "/admin/dashboard",
        "/admin/users",
        "/admin/business-rules",
        "/admin/wallets",
        "/admin/purchases",
      ])
        await request(endpoint, "GET", undefined, viewer, 403);
      await request(path, "PATCH", { ...decision, version: 1 }, viewer, 403);
      await request(list + "/default-trial", "POST", { driver }, viewer, 403);
      await request(offer, "PUT", { percent: 1 }, viewer, 403);
      await assign(["reviews", "moderate", "rides", "trials", "subscriptions"]);
      await request(list, "GET", undefined, viewer, 401);
      const reviewer = await signIn();
      assert.equal(
        (await request(path, "GET", undefined, reviewer)).passengerMobile,
        feedback.passengerMobile,
      );
      for (const section of ["rides", "trials", "subscriptions"])
        await request(list + "?section=" + section, "GET", undefined, reviewer);
      await request(offer, "PUT", { percent: 1 }, reviewer, 403);
      await request(
        "/admin/business-rules/trials",
        "POST",
        { driver, allocated: 1, requestKey: randomUUID() },
        reviewer,
        403,
      );
      await request(
        path,
        "PATCH",
        { ...decision, version: 1, flagged: true },
        reviewer,
      );
      assert.equal(
        (await request(rides, "GET", undefined, old)).rides.find(
          (r) => r.rideId === ride.rideId,
        ).ratings,
        undefined,
      );
      await request(
        path,
        "PATCH",
        { ...decision, version: 2, status: "rejected" },
        reviewer,
      );
      assert.equal(
        (await request(rides, "GET", undefined, old)).rides.find(
          (r) => r.rideId === ride.rideId,
        ).ratings,
        undefined,
      );
      await assign(["pricing"]);
      await request(path, "GET", undefined, reviewer, 401);
      const planner = await signIn();
      await request(price, "GET", undefined, planner);
      await request(list, "GET", undefined, planner, 403);
      await request("/admin/services", "GET", undefined, planner, 403);
      await assign([]);
      await request(price, "GET", undefined, planner, 401);
      await request(list, "GET", undefined, await signIn(), 403);
    },
  );
  await t.test(
    "Exhausted trials, extension retry and simultaneous ride starts",
    async () => {
      await Trial.updateOne({ driver }, { $set: { allocated: 2 } });
      await request(rides, "POST", point, old, 403);
      const extension = { driver, allocated: 1, requestKey: randomUUID() };
      await request(
        "/admin/business-rules/trials",
        "POST",
        extension,
        adminCookie,
        201,
      );
      await request(
        "/admin/business-rules/trials",
        "POST",
        extension,
        adminCookie,
        409,
      );
      const attempts = await Promise.all(
        [1, 2].map(() =>
          fetch("http://127.0.0.1:" + server.address().port + rides, {
            method: "POST",
            headers: { "Content-Type": "application/json", cookie: old },
            body: JSON.stringify(point),
          }),
        ),
      );
      assert.deepEqual(attempts.map((r) => r.status).sort(), [201, 409]);
      const started = await attempts.find((r) => r.status === 201).json();
      await request(rides + "/" + started.rideId + "/end", "POST", point, old);
      assert.equal(
        (await Trial.findOne({ driver, kind: "extension" })).used,
        1,
      );
      await request(rides, "POST", point, old, 403);
      const exhausted = await request(rides, "GET", undefined, old);
      assert.equal(exhausted.eligibility.canStart, false);
      assert.equal(exhausted.current, null);
      assert.equal(exhausted.eligibility.remainingTrialRides, 0);
    },
  );
  const root = "/driver/subscriptions";
  const { Payment, Commission, Wallet, Batch, Ledger } =
    await import("../server/modules/finance/models.ts");
  const { default: Coupon } =
    await import("../server/modules/coupons/Coupon.ts");
  const { usedUp, usage } =
    await import("../server/modules/coupons/redemptions.ts");
  const { env } = await import("../server/config/env.ts");
  const { createHmac } = await import("node:crypto");
  const preview = (coupon = "", code = 200) =>
    request(root + "/preview", "POST", { plan: row._id, coupon }, old, code);
  const buy = (body, code = 200) =>
    request(root + "/order", "POST", { termsAcceptance, ...body }, old, code);
  const order = async (coupon = "") => ({
    plan: row._id,
    coupon,
    requestKey: randomUUID(),
    version: (await preview(coupon)).version,
  });
  await request(root, "GET", undefined, adminCookie, 403);
  const free = await order();
  assert.ok((await buy(free)).activated);
  assert.ok((await buy(free)).activated);
  assert.equal(await Payment.countDocuments({ status: "free" }), 1);
  assert.equal(await Commission.countDocuments(), 0);
  const first = await Subscription.findOne({ status: "active" });
  const paidRide = await request(rides, "POST", point, old, 201);
  await request(rides + "/" + paidRide.rideId + "/end", "POST", point, old);
  assert.equal((await Trial.findOne()).used, 2);
  await request(offer, "PUT", { percent: 10 }, adminCookie);
  await buy({ ...free, requestKey: randomUUID() }, 409);
  await buy(await order(), 503);
  const partner = await User.create({
    role: "off_role_agent",
    name: "Synthetic franchise",
    email: "partner@example.test",
    phone: "9000000006",
    password,
  });
  const coupon = await Coupon.create({
    agent: partner._id,
    code: "REVIEW20",
    commissionAmount: 20,
    allServices: true,
    perCustomer: 1,
  });
  const { Rules } = await import("../server/modules/operations/models.ts");
  const { defaults } = await import("../server/modules/rules/policy.ts");
  const rules = await Rules.create({
    ...defaults.commission,
    ...defaults.review,
    ...defaults.wallet,
    bonusTarget: 0,
    bonusPaise: 0,
    version: 2,
    effectiveAt: new Date(),
    scope: "commission",
    serviceCode: "REVIEW_RATING",
    franchisePaise: 1200,
  });
  await request(offer, "PUT", { percent: 50 }, adminCookie);
  assert.equal((await preview(coupon.code)).couponApplied, false);
  await request(offer, "PUT", { percent: 10 }, adminCookie);
  const wallet = await Wallet.findOneAndUpdate(
    { driver },
    { unused: 5 },
    { returnDocument: "after" },
  );
  await Batch.create({
    wallet: wallet.id,
    payment: new mongoose.Types.ObjectId(),
    rules: rules.id,
    issued: 5,
    remaining: 5,
    unlockAt: new Date(0),
  });
  const estimate = await preview(coupon.code);
  assert.equal(estimate.reduction, 2000);
  assert.equal(estimate.walletPaise, 500);
  assert.equal(estimate.tax, 972);
  assert.equal(estimate.total, 6372);
  const original = global.fetch;
  t.after(() => {
    global.fetch = original;
  });
  let amount = 6372,
    orderId = "order_cancel";
  env.RAZORPAY_KEY_ID = "test";
  env.RAZORPAY_KEY_SECRET = randomUUID();
  global.fetch = async (url, opts) => {
    if (String(url).startsWith("http://127.0.0.1:")) return original(url, opts);
    assert.ok(String(url).startsWith("https://api.razorpay.com/v1/"));
    if (String(url).endsWith("/orders"))
      return Response.json({ amount, currency: "INR", id: orderId });
    return Response.json({
      id: "pay_example",
      order_id: orderId,
      amount,
      currency: "INR",
      status: "captured",
    });
  };
  const cancelled = await buy(await order(coupon.code));
  await request(root + "/dismiss", "POST", { orderId: cancelled.orderId }, old);
  assert.equal((await Payment.findOne({ orderId })).status, "cancelled");
  assert.equal((await Wallet.findById(wallet.id)).hold, undefined);
  assert.equal(
    (await Coupon.findById(coupon.id).select("+holds")).holds.length,
    0,
  );
  orderId = "order_example";
  const checkout = await buy(await order(coupon.code));
  assert.equal(checkout.amount, 6372);
  const paid = {
    razorpayOrderId: "order_example",
    razorpayPaymentId: "pay_example",
    razorpaySignature: createHmac("sha256", env.RAZORPAY_KEY_SECRET)
      .update("order_example|pay_example")
      .digest("hex"),
  };
  await request(
    root + "/verify",
    "POST",
    { ...paid, razorpaySignature: "wrong" },
    old,
    400,
  );
  amount++;
  await request(root + "/verify", "POST", paid, old, 409);
  assert.equal(
    (await Subscription.findOne({ pendingDriver: driver })).verifyingUntil,
    undefined,
  );
  amount--;
  for (let i = 0; i < 2; i++)
    assert.ok((await request(root + "/verify", "POST", paid, old)).activated);
  const renewal = await Subscription.findOne({ previous: first._id });
  assert.equal(+renewal.startsAt, +first.endsAt);
  assert.equal(await Payment.countDocuments({ status: "successful" }), 1);
  assert.equal((await Commission.findOne()).amountPaise, 1200);
  assert.equal(await Ledger.countDocuments({ kind: "redeem" }), 1);
  assert.equal((await Wallet.findById(wallet.id)).unused, 0);
  assert.equal((await usedUp([coupon._id])).get(coupon.id), 1);
  assert.equal((await usage([coupon._id])).get(coupon.id)[0].commission, 12);
  await preview(coupon.code, 400);
  assert.equal(
    (await request(root, "GET", undefined, old)).items[0].status,
    "scheduled",
  );
  // Owners can finish an already-started ride if availability changes,
  // but cannot start another. Other drivers cannot retrieve its QR or history.
  const activeRide = await request(rides, "POST", point, old, 201);
  const { default: ServiceModel } =
    await import("../server/modules/services/Service.ts");
  await ServiceModel.updateOne({ code: "REVIEW_RATING" }, { isActive: false });
  const disabled = await request(rides, "GET", undefined, old);
  assert.equal(disabled.current.rideId, activeRide.rideId);
  assert.equal(disabled.eligibility.canStart, false);
  await request(rides + "/" + activeRide.rideId + "/end", "POST", point, old);
  await request(rides, "POST", point, old, 403);
  const ownerQr = await request(
    rides + "/" + activeRide.rideId + "/feedback-link",
    "POST",
    { websiteOrigin: "http://192.168.1.8:5173" },
    old,
  );
  assert.ok(ownerQr.qrSvg);
  const other = await User.create({
    name: "Other Driver",
    email: "other-ride@example.test",
    password,
    role: "driver",
    phone: "9000000066",
  });
  const otherCookie = (
    await request("/auth/login", "POST", { email: other.email, password })
  ).cookie;
  assert.equal((await request(rides, "GET", undefined, otherCookie)).count, 0);
  await request(
    rides + "/" + activeRide.rideId + "/feedback-link",
    "POST",
    { websiteOrigin: "http://192.168.1.8:5173" },
    otherCookie,
    404,
  );
  await request(
    rides + "/" + activeRide.rideId + "/end",
    "POST",
    point,
    otherCookie,
    400,
  );
  await ServiceModel.updateOne({ code: "REVIEW_RATING" }, { isActive: true });
  // Unverified driver with no profile/vehicle: real admin-granted trial enables the ride.
  const noAccess = await request(rides, "GET", undefined, otherCookie);
  assert.equal(noAccess.eligibility.canStart, false);
  await request(rides, "POST", point, otherCookie, 403);
  await request(
    "/admin/business-rules/trials",
    "POST",
    { driver: other.id, allocated: 1, requestKey: randomUUID() },
    adminCookie,
    201,
  );
  const granted = await request(rides, "GET", undefined, otherCookie);
  assert.equal(granted.eligibility.canStart, true);
  assert.equal(granted.eligibility.remainingTrialRides, 1);
  const noVehicle = await request(rides, "POST", point, otherCookie, 201);
  const record = await Ride.findOne({ rideId: noVehicle.rideId }).lean();
  assert.equal(record.vehicle, undefined);
  const noVehicleEnd = await request(
    rides + "/" + noVehicle.rideId + "/end",
    "POST",
    point,
    otherCookie,
  );
  const noVehiclePreview = await request(
    "/feedback/preview",
    "POST",
    noVehicleEnd,
  );
  assert.equal(noVehiclePreview.rideId, noVehicle.rideId);
  assert.equal(noVehiclePreview.registration, undefined);
  assert.equal(noVehiclePreview.verified, false);
  await request(
    "/feedback",
    "POST",
    { ...feedback, feedbackToken: noVehicleEnd.feedbackToken },
    "",
    201,
  );
  const exhaustedOther = await request(rides, "GET", undefined, otherCookie);
  assert.equal(exhaustedOther.eligibility.remainingTrialRides, 0);
  assert.equal(exhaustedOther.eligibility.canStart, false);
  await request(rides, "POST", point, otherCookie, 403);
});
