// Separate read-only credentials. No application imports, migrations or model initialization.
import mongoose from "mongoose";
const uri = process.env.WAHANO_AUDIT_URI;
const name = process.env.WAHANO_AUDIT_DB;
if (!uri || !name || uri.split("?")[0].split("/").pop() !== name)
  throw new Error("Set WAHANO_AUDIT_URI and matching WAHANO_AUDIT_DB");
const client = new mongoose.mongo.MongoClient(uri, {
  maxPoolSize: 2,
  serverSelectionTimeoutMS: 10000,
});
try {
  await client.connect();
  const db = client.db(name);
  const collections = new Set(
    (await db.listCollections({}, { nameOnly: true }).toArray()).map(
      (c) => c.name,
    ),
  );
  for (const [key, checks] of Object.entries({
    users: {
      missingEmail: { email: { $in: [null, ""] } },
      missingRole: { role: null },
      missingStatus: { status: null },
    },
    services: { missingCode: { code: null } },
    safarsurakshaapplications: {
      missingOriginalCost: { "plan.purchaseCostPaise": null },
      confirmedWithoutPaymentId: {
        status: "confirmed",
        "payment.paymentId": null,
      },
    },
    paymenttransactions: {
      missingService: { service: null },
      missingAmount: { amountPaise: null },
    },
    coupons: {},
    commissions: {},
    wallets: {},
    educationCategorySettings: {},
  })) {
    if (!collections.has(key)) {
      console.log(key, "collection absent");
      continue;
    }
    const c = db.collection(key);
    const counts = { total: await c.countDocuments({}, { maxTimeMS: 30000 }) };
    for (const [label, filter] of Object.entries(checks))
      counts[label] = await c.countDocuments(filter, { maxTimeMS: 30000 });
    console.log(key, counts);
  }
} catch {
  console.error("Audit unavailable. Check database access and query timeouts.");
  process.exitCode = 1;
} finally {
  await client.close();
}
