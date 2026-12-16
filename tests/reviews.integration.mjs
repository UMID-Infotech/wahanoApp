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
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/driver", driverRoutes)
    .use("/feedback", passengerFeedback)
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
  const { default: Service, ensureServices } =
    await import("../server/modules/services/Service.ts");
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
    { ...plan, days: 67 },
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
  const ride = await request(rides, "POST", point, old, 201);
  await request(rides, "POST", point, old, 409);
  const end = rides + "/" + ride.rideId + "/end";
  const [a, b] = await Promise.all([
    request(end, "POST", point, old),
    request(end, "POST", point, old),
  ]);
  assert.equal(a.feedbackToken, b.feedbackToken);
  assert.equal((await Trial.findOne()).used, 1);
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
  await request("/feedback", "POST", feedback, "", 201);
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
  assert.equal((await history()).ratings, undefined);
  await Review.updateOne({}, { visibleAt: new Date(0) });
  assert.equal((await history()).ratings.overall, 4);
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
});
