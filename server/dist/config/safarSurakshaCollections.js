import mongoose from "mongoose";
import connectDB from "./db.js";
import { resolveCollections } from "./collectionNames.js";
// Resolve once, before Mongoose can create an empty collection under a new name.
await connectDB();
const db = mongoose.connection.db;
if (!db)
    throw new Error("MongoDB is unavailable.");
const names = await db.listCollections({}, { nameOnly: true }).toArray();
export const collections = resolveCollections(new Set(names.map(({ name }) => name)));
//# sourceMappingURL=safarSurakshaCollections.js.map