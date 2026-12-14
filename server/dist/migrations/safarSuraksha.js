// Offline, local-only migration. It never loads the application's environment or models.
import mongoose from "mongoose";
import { collectionNames, resolveCollections, } from "../config/collectionNames.js";
const apply = process.argv.includes("--apply");
const client = new mongoose.mongo.MongoClient("mongodb://127.0.0.1:27017/wahano", { serverSelectionTimeoutMS: 5000 });
try {
    const db = client.db();
    const existing = new Set((await db.listCollections({}, { nameOnly: true }).toArray()).map(({ name }) => name));
    resolveCollections(existing);
    for (const [oldName, newName] of Object.values(collectionNames)) {
        if (!existing.has(oldName))
            continue;
        const source = db.collection(oldName);
        const count = await source.countDocuments();
        console.log(`${apply ? "Renaming" : "Preview"} ${oldName} -> ${newName} (${count} documents)`);
        if (apply) {
            const target = await source.rename(newName, { dropTarget: false });
            if ((await target.countDocuments()) !== count)
                throw new Error(`Unexpected count in ${newName}`);
        }
    }
    console.log("Local collection check complete.");
}
finally {
    await client.close();
}
//# sourceMappingURL=safarSuraksha.js.map