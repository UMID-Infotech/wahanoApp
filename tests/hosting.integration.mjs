import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import mongoose from "mongoose";
import { validateHosting } from "../server/config/hosting.ts";
const run = promisify(execFile);
const name = "hosting_" + randomUUID().replaceAll("-", "");
const uri = "mongodb://127.0.0.1:27017/" + name;
const config = {
  NODE_ENV: "production",
  PORT: "4242",
  WAHANO_JOBS_MODE: "cron",
  JWT_SECRET: randomUUID(),
  WAHANO_APP_URL: "https://example.test",
  CLIENT_URL: "https://example.test",
  MONGODB_URI: uri,
  WAHANO_DB_NAME: name,
};
test("hosted server rejects unsafe or incomplete configuration", () => {
  assert.equal(validateHosting(config).port, 4242);
  for (const bad of [
    { PORT: "0" },
    { NODE_ENV: "development" },
    { CLIENT_URL: "*" },
    { WAHANO_DB_NAME: "other" },
    {
      WAHANO_DB_NAME: "wahano_demo",
      MONGODB_URI: "mongodb://localhost/wahano_demo",
    },
    { JWT_SECRET: "short" },
    { WAHANO_JOBS_MODE: "wrong" },
    { RAZORPAY_KEY_ID: "missing-secret" },
  ])
    assert.throws(() => validateHosting({ ...config, ...bad }));
});
test("legacy category import survives file removal, edits, reconnect and history audit", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "categories-"));
  process.env.EDUCATION_CATEGORIES_FILE = join(dir, "old.json");
  const connect = () =>
    mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
  await connect();
  t.after(async () => {
    if (mongoose.connection.name === name)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await rm(dir, { recursive: true, force: true });
  });
  const { readEducationCategories: read, saveEducationCategories: save } =
    await import("../server/modules/education/educationCategoryStore.ts");
  await writeFile(
    process.env.EDUCATION_CATEGORIES_FILE,
    JSON.stringify({
      categories: [{ id: "benefits", label: { en: "Original" } }],
    }),
  );
  const labels = await read();
  assert.equal(labels[1].label.en, "Original");
  labels[1].label.en = "Updated";
  await save(labels);
  await rm(process.env.EDUCATION_CATEGORIES_FILE);
  await mongoose.disconnect();
  await connect();
  assert.deepEqual(await read(), labels);
  const db = mongoose.connection.db;
  await db
    .collection("safarsurakshaapplications")
    .insertOne({ status: "confirmed" });
  const before = await db
    .collection("safarsurakshaapplications")
    .find()
    .toArray();
  const { stdout } = await run(
    process.execPath,
    ["scripts/audit-history.mjs"],
    { env: { WAHANO_AUDIT_DB: name, WAHANO_AUDIT_URI: uri } },
  );
  assert.match(stdout, /missingOriginalCost: 1/);
  assert.deepEqual(
    await db.collection("safarsurakshaapplications").find().toArray(),
    before,
  );
});
