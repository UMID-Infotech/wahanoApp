// Offline, local-only migration. Never load application environment or models.
// Stop the application before --apply.
import mongoose from "mongoose";
import { reconcileSafarPlans } from "./safarSurakshaPlans.js";

const client = new mongoose.mongo.MongoClient(
  "mongodb://127.0.0.1:27017/wahano",
  { serverSelectionTimeoutMS: 5000 },
);
try {
  await client.connect();
  await reconcileSafarPlans(client.db(), process.argv.includes("--apply"));
} finally {
  await client.close();
}
