// Offline, local-only migration. It never loads the application's environment or models.
import { createHash } from "node:crypto";
import mongoose from "mongoose";
import { collectionNames, resolveCollections, } from "../config/collectionNames.js";
const apply = process.argv.includes("--apply");
const client = new mongoose.mongo.MongoClient("mongodb://127.0.0.1:27017/wahano", { serverSelectionTimeoutMS: 5000 });
try {
    const db = client.db();
    const existing = new Set((await db.listCollections({}, { nameOnly: true }).toArray()).map(({ name }) => name));
    const oldName = resolveCollections(existing).plans;
    const newName = collectionNames.plans[2];
    if (existing.has(oldName) && oldName !== newName) {
        const source = db.collection(oldName);
        const count = await source.countDocuments();
        const fingerprint = async (name) => {
            const hash = createHash("sha256");
            for await (const record of db
                .collection(name)
                .find({}, { promoteValues: false })
                .sort({ _id: 1 }))
                hash.update(mongoose.mongo.BSON.serialize(record));
            return hash.digest("hex");
        };
        const before = await fingerprint(oldName);
        console.log("Document checksum", before);
        console.log(`${apply ? "Renaming" : "Preview"} ${oldName} -> ${newName} (${count} documents)`);
        if (apply) {
            const target = await source.rename(newName, { dropTarget: false });
            if ((await target.countDocuments()) !== count ||
                before !== (await fingerprint(newName)))
                throw new Error(`Unexpected documents in ${newName}`);
        }
    }
    console.log("Local collection check complete.");
}
finally {
    await client.close();
}
//# sourceMappingURL=safarSuraksha.js.map