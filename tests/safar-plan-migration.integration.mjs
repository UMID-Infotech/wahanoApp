import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { reconcileSafarPlans } from "../server/migrations/safarSurakshaPlans.ts";

test("Safar plan migration previews, preserves IDs and applications, refuses populated destinations and is repeat-safe", async (t) => {
  const client = new mongoose.mongo.MongoClient("mongodb://127.0.0.1:27017", {
    serverSelectionTimeoutMS: 5000,
  });
  await client.connect();
  const db = client.db(
    "safar_migration_test_" + randomUUID().replaceAll("-", ""),
  );
  t.after(async () => {
    await db.dropDatabase();
    await client.close();
  });
  const plan = {
    _id: new mongoose.Types.ObjectId(),
    slug: "migration-test",
    price: { amount: 100 },
    providerPlanId: 120,
  };
  const applications = db.collection("safar_suraksha_applications");
  const old = db.collection("safar_suraksha_plans");
  const canonical = db.collection("services_and_plans");
  await old.insertOne(plan);
  await old.createIndex({ slug: 1 }, { unique: true });
  await db.createCollection("services_and_plans");
  await applications.insertMany(
    Array.from({ length: 6 }, (_, i) => ({
      plan: { planId: i === 5 ? new mongoose.Types.ObjectId() : plan._id },
      status: "active",
    })),
  );
  const before = await applications.find().sort({ _id: 1 }).toArray();
  await reconcileSafarPlans(db, false);
  assert.equal(await old.countDocuments(), 1);
  assert.equal(await canonical.countDocuments(), 0);
  await canonical.insertOne({ slug: "conflict" });
  await assert.rejects(reconcileSafarPlans(db, true), /Multiple populated/);
  assert.equal(await old.countDocuments(), 1);
  await canonical.deleteMany({});
  await reconcileSafarPlans(db, true);
  assert.equal(
    (await db.listCollections({ name: "safar_suraksha_plans" }).toArray())
      .length,
    0,
  );
  assert.deepEqual(await canonical.findOne({ _id: plan._id }), plan);
  assert.deepEqual(
    await applications.find().sort({ _id: 1 }).toArray(),
    before,
  );
  assert.ok(
    (await canonical.indexes()).some((i) => i.unique && i.key.slug === 1),
  );
  await reconcileSafarPlans(db, true);
  assert.equal(await canonical.countDocuments(), 1);
  // Model is bound to canonical even when an empty legacy collection reappears.
  await db.createCollection("safar_suraksha_plans");
  process.env.JWT_SECRET = randomUUID();
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db.databaseName);
  t.after(async () => mongoose.disconnect());
  const { default: SafarSurakshaPlan } =
    await import("../server/modules/safar-suraksha/SafarSurakshaPlan.ts");
  assert.equal(SafarSurakshaPlan.collection.name, "services_and_plans");
  assert.equal(
    (await SafarSurakshaPlan.findById(plan._id).lean()).slug,
    plan.slug,
  );
});
