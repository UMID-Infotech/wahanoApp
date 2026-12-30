import { createHash } from "node:crypto";
import mongoose from "mongoose";
import { registry } from "../modules/finance/paymentController.js";
type Db = ReturnType<mongoose.mongo.MongoClient["db"]>;
import {
  canonicalPlanCollection,
  legacyPlanCollections,
  resolveCollections,
} from "../config/collectionNames.js";

export async function reconcileSafarPlans(db: Db, apply: boolean) {
  const existing = new Set(
    (await db.listCollections({}, { nameOnly: true }).toArray()).map(
      ({ name }) => name,
    ),
  );
  const { applications } = resolveCollections(existing, new Set());
  const newName = canonicalPlanCollection;
  const fingerprint = async (name: string) => {
    const hash = createHash("sha256");
    let count = 0;
    for await (const record of db
      .collection(name)
      .find({}, { promoteValues: false })
      .sort({ _id: 1 })) {
      hash.update(mongoose.mongo.BSON.serialize(record));
      count++;
    }
    return { count, checksum: hash.digest("hex") };
  };
  const candidates: string[] = [];
  for (const name of legacyPlanCollections) {
    if (existing.has(name) && (await db.collection(name).countDocuments()) > 0)
      candidates.push(name);
  }
  const targetCount = existing.has(newName)
    ? await db.collection(newName).countDocuments()
    : 0;
  if (candidates.length > 1 || (candidates.length && targetCount))
    throw new Error(
      "Multiple populated plan collections. Manual reconciliation required; no changes made.",
    );
  const oldName = candidates[0];
  const describeLinks = async (planCollection: string) => {
    let linked = 0,
      missing = 0,
      withoutPlanId = 0;
    for await (const { plan } of db
      .collection(applications)
      .find({}, { projection: { "plan.planId": 1 } })) {
      if (!plan?.planId) withoutPlanId++;
      else if (
        await db
          .collection(planCollection)
          .findOne({ _id: plan.planId }, { projection: { _id: 1 } })
      )
        linked++;
      else missing++;
    }
    return { linked, missing, withoutPlanId };
  };
  console.log("Database:", db.databaseName);
  console.log("Canonical collection:", newName, "documents:", targetCount);
  if (!oldName) {
    console.log("No populated legacy plans. Nothing to migrate.");
    console.log("Application links:", await describeLinks(newName));
  } else {
    const before = await fingerprint(oldName);
    const applicationBefore = await fingerprint(applications);
    const linksBefore = await describeLinks(oldName);
    console.log("Source:", oldName, before);
    console.log("Applications:", applicationBefore.count, linksBefore);
    if (linksBefore.missing || linksBefore.withoutPlanId)
      console.log(
        "Existing unresolved/missing plan references will not be altered.",
      );
    console.log(
      `${apply ? "Renaming" : "Preview"} ${oldName} -> ${newName}; empty destination may be replaced.`,
    );
    if (apply) {
      // Re-check the empty destination immediately before the metadata rename.
      if (await db.collection(newName).countDocuments())
        throw new Error("Destination no longer empty. Stopping.");
      await db
        .collection(oldName)
        .rename(newName, { dropTarget: existing.has(newName) });
      const after = await fingerprint(newName);
      const applicationAfter = await fingerprint(applications);
      const linksAfter = await describeLinks(newName);
      if (
        JSON.stringify(before) !== JSON.stringify(after) ||
        JSON.stringify(applicationBefore) !==
          JSON.stringify(applicationAfter) ||
        JSON.stringify(linksBefore) !== JSON.stringify(linksAfter)
      )
        throw new Error(
          "Migration verification failed; inspect the database before starting.",
        );
      console.log(
        "Verified: plan bytes, IDs, application records and reference counts unchanged.",
      );
      console.log("Application links:", linksAfter);
    }
  }
  console.log("Local collection check complete.");
}

// Explicit offline catalogue normalization. No creation, no reassignment.
export async function reconcileServiceTypes(db: Db, apply: boolean) {
  const services = db.collection("services");
  const rows = await services
    .find({ code: { $in: Object.keys(registry) } })
    .toArray();
  for (const row of rows) {
    const kind = registry[row.code as keyof typeof registry].kind;
    if (row.serviceType != null && row.serviceType !== kind)
      throw Error(
        "Conflicting service type for " + row.code + "; no records changed.",
      );
  }
  const missing = rows.filter((row) => row.serviceType == null);
  const changes = missing.map((row) => ({
    code: row.code,
    serviceType: registry[row.code as keyof typeof registry].kind,
  }));
  console.log(apply ? "Apply" : "Preview", changes);
  let updated = 0;
  if (apply)
    for (const row of missing) {
      const result = await services.updateOne(
        { _id: row._id, code: row.code, serviceType: null },
        {
          $set: {
            serviceType: registry[row.code as keyof typeof registry].kind,
          },
        },
      );
      if (!result.matchedCount)
        throw Error(
          "Service changed during migration. Stop and repeat preview.",
        );
      updated += result.modifiedCount;
    }
  console.log(
    "No service records created; prices and references unchanged. Updated:",
    updated,
  );
  return { changes, updated };
}
