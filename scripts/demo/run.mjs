import mongoose from "mongoose";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { env } from "../../server/config/env.ts";
import { resolveCollections } from "../../server/config/collectionNames.ts";
import { verify } from "./verify.mjs";

const command = process.argv[2];
assert(["seed", "verify", "clean"].includes(command));
assert(
  env.demo &&
    !env.isProduction &&
    env.MONGODB_URI === "mongodb://127.0.0.1:27017/wahano_demo",
  "Demo database only",
);
assert(
  !env.LAWYERED_BASE_URL && !env.RAZORPAY_KEY_ID && !env.IMAGEKIT_PRIVATE_KEY,
);
await mongoose.connect(env.MONGODB_URI, {
  directConnection: true,
  serverSelectionTimeoutMS: 4000,
});
try {
  const db = mongoose.connection.db;
  assert.equal(db.databaseName, "wahano_demo");
  const runs = db.collection("_wahano_demo_runs");
  const run = await runs.findOne({ _id: "phase42" });
  if (command === "clean") {
    if (run) {
      assert(
        typeof run.token === "string" && /^[a-f0-9-]{36}$/.test(run.token),
        "Invalid demo run token",
      );
      for (const name of run.collections) {
        const collection = db.collection(name);
        await collection.deleteMany({ _demoRun: run.token });
      }
      await runs.deleteOne({ _id: run._id, token: run.token });
    }
    console.log("Removed only tagged demo rows. Source database unchanged.");
  } else if (run) {
    assert.equal(
      run.status,
      "ready",
      "Interrupted seed. Run npm run seed:demo:clean before reseeding.",
    );
    await verify(db, run);
  } else {
    assert.equal(command, "seed", "Run npm run seed:demo first.");
    const source = mongoose.connection.getClient().db("wahano");
    const names = resolveCollections(
      new Set((await source.listCollections().toArray()).map((x) => x.name)),
    );
    const { generate } = await import("./fixtures.mjs");
    const { tables, legacyOrphans } = await generate(source, names);
    const token = randomUUID();
    const manifest = {
      _id: "phase42",
      token,
      status: "writing",
      walletBasis: "pre-tax",
      createdAt: new Date(),
      legacyOrphans,
      collections: [...tables.keys()],
      counts: {},
    };
    for (const [name, rows] of tables) {
      assert.equal(
        await db.collection(name).estimatedDocumentCount(),
        0,
        "Unmanaged data in wahano_demo." + name + "; refusing to overwrite it.",
      );
      manifest.counts[name] = rows.length;
    }
    await runs.insertOne(manifest);
    for (const [name, rows] of tables) {
      if (rows.length)
        await db
          .collection(name)
          .insertMany(rows.map((row) => ({ ...row, _demoRun: token })));
    }
    await verify(db, manifest);
    await runs.updateOne(
      { _id: manifest._id, token },
      { $set: { status: "ready" } },
    );
  }
} finally {
  await mongoose.disconnect();
}
