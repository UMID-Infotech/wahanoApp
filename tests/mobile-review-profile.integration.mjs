import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";

test("own and public review profile: automatic eligibility, ratings, privacy, exhausted trial and expired subscription", async (t) => {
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
  const { Review, Ride, Subscription, Trial } =
    await import("../server/modules/reviews/models.ts");
  const { Profile, Vehicle } =
    await import("../server/modules/operations/models.ts");
  const { baseline } = await import("./service-fixtures.mjs");
  const { activeRules } = await import("../server/modules/rules/rules.ts");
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
      data: raw.startsWith("{") ? JSON.parse(raw) : {},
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
  assert.equal(
    (await request("/driver/profile", "GET", undefined, cookie)).data
      .publicCode,
    null,
  );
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
  await request("/driver/review-profile/share", "POST", {}, cookie, 403);
  await Subscription.collection.insertOne({ driver: u._id, status: "pending" });
  assert.equal(
    (await request("/driver/review-profile", "GET", undefined, cookie)).data
      .publicCode,
    null,
  );
  await Subscription.deleteMany({ driver: u._id });
  await Trial.create({
    driver: u._id,
    kind: "default",
    allocated: 5,
    used: 5,
    rules,
  });
  const { publicCode } = (
    await request("/driver/profile", "GET", undefined, cookie)
  ).data;
  assert.ok(publicCode);
  assert.equal(
    (await request("/driver/review-profile", "GET", undefined, cookie)).data
      .publicCode,
    publicCode,
  );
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
  await Trial.deleteMany({ driver: u._id });
  await Subscription.collection.insertOne({
    driver: u._id,
    status: "expired",
    endsAt: new Date(0),
  });
  assert.equal((await request("/public/" + publicCode)).data.total, 27);
  const profilePath = "/driver/profile";
  const before = (await request(profilePath, "GET", undefined, cookie)).data;
  assert.equal(before.phone, u.phone);
  assert.equal(before.publicCode, publicCode);
  const edited = (
    await request(
      profilePath,
      "POST",
      {
        name: "Updated Driver",
        email: "test@example.invalid",
        birthDate: "1990-03-01",
        experienceYears: 8,
        state: "Uttar Pradesh",
        city: "Noida",
        about: "Local test bio",
        phone: "9000009999",
        isVerified: true,
      },
      cookie,
    )
  ).data;
  assert.equal(edited.name, "Updated Driver");
  assert.equal(edited.phone, u.phone);
  assert.equal((await request("/public/" + publicCode)).data.city, "Noida");
  const added = (
    await request(
      profilePath + "/vehicle",
      "POST",
      {
        registration: "TESTVEHICLE2",
        make: "Test Brand",
        category: "Car",
        model: "Test Model",
        colour: "Blue",
        seats: 4,
        showRegistration: false,
      },
      cookie,
    )
  ).data;
  assert.equal(added.vehicles.length, 2);
  const newVehicle = added.vehicles.find(
    (v) => v.registration === "TESTVEHICLE2",
  );
  const visible = (await request("/public/" + publicCode)).data.vehicles.find(
    (v) => v.id === newVehicle.id,
  );
  assert.equal(visible.registration, null);
  await request(
    profilePath + "/vehicle",
    "POST",
    {
      id: String(v._id),
      registration: "CHANGEVERIFY",
      make: "Test",
      category: "Car",
      model: "",
      colour: "",
      seats: null,
      showRegistration: false,
    },
    cookie,
    409,
  );
  const foreign = await Vehicle.create({
    driver: new mongoose.Types.ObjectId(),
    registration: "FOREIGNTEST",
    make: "Other",
    category: "Car",
  });
  await request(
    profilePath + "/vehicle",
    "POST",
    {
      id: String(foreign._id),
      registration: "FOREIGNTEST",
      make: "Other",
      category: "Car",
      model: "",
      colour: "",
      seats: null,
      showRegistration: false,
    },
    cookie,
    404,
  );
  await request(
    profilePath + "/media/authorize",
    "POST",
    {
      slot: "photo0",
      vehicle: String(foreign._id),
      mime: "image/jpeg",
      size: 100,
    },
    cookie,
    404,
  );
  await request(
    profilePath + "/media/remove",
    "POST",
    { slot: "photo0", vehicle: String(foreign._id) },
    cookie,
    404,
  );
  await request(
    profilePath + "/media/authorize",
    "POST",
    { slot: "avatar", mime: "image/jpeg", size: 100 },
    cookie,
    503,
  );
  const { env } = await import("../server/config/env.ts");
  const { Files } = await import("@imagekit/nodejs/resources/files");
  const { Metadata } =
    await import("@imagekit/nodejs/resources/files/metadata");
  const jwt = (await import("jsonwebtoken")).default;
  env.IMAGEKIT_PRIVATE_KEY = "private_mock_only";
  env.IMAGEKIT_PUBLIC_KEY = "public_mock_only";
  let filePath = "",
    mime = "image/jpeg",
    size = 100,
    duration = undefined,
    omitDetails = false;
  t.mock.method(Files.prototype, "get", async (fileId) => ({
    fileId,
    filePath,
    url: "https://ik.imagekit.io/test/" + fileId,
    mime: omitDetails ? undefined : mime,
    size: omitDetails ? undefined : size,
    duration: omitDetails ? undefined : duration,
    isPrivateFile: false,
  }));
  t.mock.method(Metadata.prototype, "get", async () => ({
    format: mime === "video/mp4" ? "mp4" : "jpg",
    size,
    duration,
  }));
  const removed = [];
  t.mock.method(Files.prototype, "delete", async (fileId) => {
    removed.push(fileId);
  });
  const authz = (
    await request(
      profilePath + "/media/authorize",
      "POST",
      { slot: "avatar", mime, size },
      cookie,
    )
  ).data;
  assert.equal(authz.url, "https://upload.imagekit.io/api/v2/files/upload");
  const claims = jwt.verify(authz.fields.token, env.IMAGEKIT_PRIVATE_KEY);
  assert.equal(claims.folder, authz.fields.folder);
  assert.ok(claims.checks.includes("5242880"));
  filePath = "/wrong/owner.jpg";
  await request(
    profilePath + "/media/complete",
    "POST",
    { ticket: authz.ticket, fileId: "fakeavatar123" },
    cookie,
    403,
  );
  filePath = authz.fields.folder + "/" + authz.fields.fileName;
  await request(
    profilePath + "/media/complete",
    "POST",
    { ticket: authz.ticket, fileId: "fakeavatar123" },
    cookie,
  );
  assert.equal(
    (await request("/public/" + publicCode)).data.photo,
    "https://ik.imagekit.io/test/fakeavatar123",
  );
  await request(
    profilePath + "/media/remove",
    "POST",
    { slot: "avatar" },
    cookie,
  );
  assert.ok(removed.includes("fakeavatar123"));
  const photoAuth = async () =>
    (
      await request(
        profilePath + "/media/authorize",
        "POST",
        { slot: "photo0", vehicle: newVehicle.id, mime, size },
        cookie,
      )
    ).data;
  for (const id of ["fakephoto123", "fakephoto456"]) {
    const photo = await photoAuth();
    filePath = photo.fields.folder + "/" + photo.fields.fileName;
    await request(
      profilePath + "/media/complete",
      "POST",
      { ticket: photo.ticket, fileId: id },
      cookie,
    );
  }
  assert.ok(removed.includes("fakephoto123"));
  assert.deepEqual(
    (await request("/public/" + publicCode)).data.vehicles.find(
      (v) => v.id === newVehicle.id,
    ).photos,
    ["https://ik.imagekit.io/test/fakephoto456"],
  );
  mime = "video/mp4";
  size = 1024;
  duration = 40;
  const videoAuth = (
    await request(
      profilePath + "/media/authorize",
      "POST",
      { slot: "video", vehicle: newVehicle.id, mime, size },
      cookie,
    )
  ).data;
  filePath = videoAuth.fields.folder + "/" + videoAuth.fields.fileName;
  omitDetails = true;
  await request(
    profilePath + "/media/complete",
    "POST",
    { ticket: videoAuth.ticket, fileId: "fakevideo123" },
    cookie,
  );
  assert.equal(
    (await request("/public/" + publicCode)).data.vehicles.find(
      (v) => v.id === newVehicle.id,
    ).video,
    "https://ik.imagekit.io/test/fakevideo123",
  );
  // No live provider calls: both ImageKit metadata and deletion were mocked.
  env.IMAGEKIT_PRIVATE_KEY = "";
  env.IMAGEKIT_PUBLIC_KEY = "";
  await User.updateOne({ _id: u._id }, { status: "inactive" });
  await request("/public/" + publicCode, "GET", undefined, "", 404);
});
