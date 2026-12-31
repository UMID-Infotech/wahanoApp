// Offline, local-only migration. Never load application environment or models.
// Stop the application before --apply.
import mongoose from "mongoose";
import {
  reconcileSafarPlans,
  reconcileServiceTypes,
  reconcileCommercialTerms,
  reconcileServiceBindings,
} from "./safarSurakshaPlans.js";

const client = new mongoose.mongo.MongoClient(
  "mongodb://127.0.0.1:27017/wahano",
  { serverSelectionTimeoutMS: 5000 },
);
try {
  await client.connect();
  const apply = process.argv.includes("--apply");
  if (process.argv.includes("--catalog-types")) {
    await reconcileCommercialTerms(client.db(), false);
    await reconcileServiceTypes(client.db(), apply);
    if (apply) await reconcileCommercialTerms(client.db(), true);
    await reconcileServiceBindings(client.db(), apply);
  } else await reconcileSafarPlans(client.db(), apply);
} finally {
  await client.close();
}
