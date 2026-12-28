import mongoose from "mongoose";
import connectDB from "./db.js";
import {
  legacyPlanCollections,
  resolveCollections,
} from "./collectionNames.js";

// Resolve before Mongoose creates collections. Empty obsolete plan collections
// are harmless; populated legacy collections require explicit reconciliation.
await connectDB();
const db = mongoose.connection.db;
if (!db) throw new Error("MongoDB is unavailable.");
const names = await db.listCollections({}, { nameOnly: true }).toArray();
const existing = new Set(names.map(({ name }) => name));
const populatedLegacyPlans = new Set<string>();
for (const name of legacyPlanCollections) {
  if (
    existing.has(name) &&
    (await db.collection(name).findOne({}, { projection: { _id: 1 } }))
  )
    populatedLegacyPlans.add(name);
}
export const collections = resolveCollections(existing, populatedLegacyPlans);
