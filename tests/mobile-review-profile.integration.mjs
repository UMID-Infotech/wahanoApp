import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";

test("own and public review profile: share consent, ratings, privacy, no purchase required", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  const db = "mobile_review_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db, {
    serverSelectionTimeoutMS: 5000,
  });
  t.after(async () => {
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const { default: User } = await import("../server/modules/users/User.ts");
  const { default: auth } =
    await import("../server/modules/auth/authRoutes.ts");
  const { default: driver } =
    await import("../server/modules/drivers/driverRoutes.ts");
  const { publicReviewProfile } =
    await import("../server/modules/reviews/profile.ts");
  const { Review, Ride, Subscription } =
    await import("../server/modules/reviews/models.ts");
  const { Profile, Vehicle } =
    await import("../server/modules/operations/models.ts");
  const { baseline, activeRules } =
    await import("../server/modules/rules/rules.ts");
  await baseline();
  const { id: rules } = await activeRules("review");
  const password = randomUUID();
  const u = await User.create({
    name: "Local test driver",
    email: "test@example.invalid",
    phone: "9000000001",
    password,
    role: "driver",
    driverProfile: {
      city: "Test city",
      experienceYears: 6,
      photoUrl: "https://ik.imagekit.io/test/profile.png",
    },
  });
  const v = await Vehicle.create({
    driver: u._id,
    registration: "TESTPROFILE",
    category: "Car",
    make: "Test",
    front: "private:000000000000000000000001",
    rear: "https://ik.imagekit.io/test/rear.png",
    left: "https://other.example/left.png",
  });
  await Profile.create({
    driver: u._id,
    vehicle: v._id,
    licence: "TESTSECRET",
    validUntil: new Date(Date.now() + 86400000),
    status: "pending",
    active: true,
  });
  const now = new Date();
  for (let i = 0; i < 30; i++) {
    const rating = i < 20 ? 5 : 4;
    const id = new mongoose.Types.ObjectId();
    await Ride.collection.insertOne({
      _id: id,
      driver: u._id,
      status: "completed",
      rideId: "test-" + i,
      vehicle: v._id,
    });
    await Review.create({
      driver: u._id,
      ride: id,
      rules,
      passengerName: "Synthetic Passenger",
      passengerMobile: "9999999999",
      comment: "Local test only",
      ratings: Object.fromEntries(
        [
          "behaviour",
          "driving",
          "cleanliness",
          "safety",
          "punctuality",
          "overall",
        ].map((k) => [k, rating]),
      ),
      submittedAt: now,
      visibleAt: i === 29 ? new Date(+now + 86400000) : now,
      dayIST: "2026-01-01",
      status: i === 27 ? "pending" : "verified",
      flagged: i === 28,
    });
  }
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/driver", driver)
    .use("/public", publicReviewProfile)
    .listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const root = "http://127.0.0.1:" + server.address().port;
  async function request(
    path,
    method = "GET",
    body,
    cookie = "",
    expected = 200,
  ) {
    const res = await fetch(root + path, {
      method,
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json", cookie },
    });
    const raw = await res.text();
    assert.equal(res.status, expected, path + " " + raw);
    return {
      data: JSON.parse(raw || "{}"),
      cookie: res.headers.get("set-cookie")?.split(";")[0],
    };
  }
  const login = await request("/auth/login-mobile", "POST", {
    phone: u.phone,
    password,
  });
  const cookie = login.cookie;
  await request("/driver/review-profile", "GET", undefined, "", 401);
  const own = (
    await request("/driver/review-profile", "GET", undefined, cookie)
  ).data;
  assert.equal(own.publicCode, null);
  assert.equal(own.total, 27);
  assert.equal(own.average, 4.7);
  assert.equal(own.completedTrips, 30);
  assert.equal(own.reviews.length, 25);
  assert.equal(own.hasMore, true);
  assert.equal(own.verified, false);
  assert.equal(own.phone, undefined);
  assert.deepEqual(own.vehicle.photos, [
    "https://ik.imagekit.io/test/rear.png",
  ]);
  await request("/driver/review-profile/share", "POST", {}, cookie, 400);
  const { publicCode } = (
    await request(
      "/driver/review-profile/share",
      "POST",
      { consent: true },
      cookie,
    )
  ).data;
  assert.ok(publicCode);
  const publicData = (await request("/public/" + publicCode)).data;
  assert.equal(publicData.phone, u.phone);
  assert.equal(publicData.total, 27);
  assert.equal(publicData.reviews[0].name, "Synthetic P.");
  assert.equal(publicData.publicCode, undefined);
  assert.doesNotMatch(
    JSON.stringify(publicData),
    /9999999999|TESTSECRET|private:|password|passengerMobile/,
  );
  assert.equal(await Subscription.countDocuments({ driver: u._id }), 0);
  const next = (await request("/public/" + publicCode + "?page=2")).data;
  assert.equal(next.reviews.length, 2);
  assert.equal(next.hasMore, false);
  assert.equal(
    (
      await request(
        "/driver/review-profile/share",
        "POST",
        { consent: true },
        cookie,
      )
    ).data.publicCode,
    publicCode,
  );
  await Subscription.collection.insertOne({
    driver: u._id,
    status: "expired",
    endsAt: new Date(0),
  });
  assert.equal((await request("/public/" + publicCode)).data.total, 27);
  await User.updateOne({ _id: u._id }, { status: "inactive" });
  await request("/public/" + publicCode, "GET", undefined, "", 404);
});
