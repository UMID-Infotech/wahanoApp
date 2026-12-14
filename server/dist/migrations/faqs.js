// Offline only. Allow neither .env overrides nor network destinations.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import mongoose from "mongoose";
import Faq from "../modules/faqs/Faq.js";
import Service, { defaults, ensureServices, } from "../modules/services/Service.js";
const { ObjectId, BSON } = mongoose.mongo;
const apply = process.argv.includes("--apply");
const folder = process.argv.slice(2).find((s) => !s.startsWith("--"));
function readExport(file) {
    const text = readFileSync(file, "utf8")
        .replace(/^\uFEFF/, "")
        .trim();
    const parse = (s) => BSON.EJSON.parse(s, { relaxed: true });
    if (!text)
        return [];
    if (text.startsWith("["))
        return parse(text);
    try {
        return [parse(text)];
    }
    catch {
        return text
            .split(/\r?\n/)
            .filter((s) => s.trim())
            .map(parse);
    }
}
function localized(value) {
    return typeof value === "string"
        ? { en: value, hi: value, hinglish: value }
        : value;
}
try {
    await mongoose.connect("mongodb://127.0.0.1:27017/wahano", {
        autoCreate: false,
        autoIndex: false,
        serverSelectionTimeoutMS: 5000,
    });
    const db = mongoose.connection.db;
    const services = await Service.find().lean();
    for (const d of defaults)
        if (services.some((s) => s.slug === d.slug && s.code !== d.code))
            throw Error("Service slug conflict: " + d.slug);
    const safar = services.find((s) => s.code === "SAFAR_SURAKSHA")?._id ?? new ObjectId();
    const target = db.collection("faqs");
    const rows = await target.find().toArray();
    const sources = [];
    for (const name of ["insurancefaqs", "safar_suraksha_faqs"])
        sources.push([name, await db.collection(name).find().toArray()]);
    if (folder)
        for (const name of ["faqs", "insurancefaqs"])
            sources.push([
                name,
                readExport(join(folder, "wahano." + name + ".json")),
            ]);
    const ids = new Map();
    const keys = new Set();
    const inserts = [];
    const updates = [];
    let skipped = 0;
    async function collect(raw, existing, serviceId) {
        if (!(raw["_id"] instanceof ObjectId) ||
            typeof raw["id"] !== "string" ||
            !raw["id"].trim())
            throw Error("Expected Extended JSON ObjectId and FAQ slug");
        const f = new Faq({
            ...raw,
            serviceId,
            question: localized(raw["question"]),
            answer: localized(raw["answer"]),
        });
        await f.validate();
        const key = String(f.serviceId) + "/" + f.id;
        const fingerprint = JSON.stringify([
            key,
            f.question,
            f.answer,
            f.order,
            f.isActive,
        ]);
        const old = ids.get(String(f._id));
        if (old === fingerprint) {
            skipped++;
            return;
        }
        if (old || keys.has(key))
            throw Error("Conflicting FAQ ID or slug: " + key + ". No records overwritten.");
        keys.add(key);
        ids.set(String(f._id), fingerprint);
        const doc = f.toObject();
        if (!existing)
            inserts.push(doc);
        else if (typeof raw["question"] === "string" ||
            typeof raw["answer"] === "string" ||
            raw["serviceId"] === undefined ||
            raw["isActive"] === undefined ||
            raw["order"] === undefined)
            updates.push(doc);
    }
    for (const row of rows)
        await collect(row, true, row["serviceId"] ?? null);
    for (const [name, items] of sources) {
        console.log(name, items.length);
        for (const item of items)
            await collect(item, false, name === "faqs" ? null : safar);
    }
    console.log(apply ? "Apply" : "Preview", {
        existing: rows.length,
        insert: inserts.length,
        convert: updates.length,
        skipped,
    });
    if (apply) {
        await Service.createIndexes();
        if (!services.some((s) => s.code === "SAFAR_SURAKSHA"))
            await Service.create({ ...defaults[0], _id: safar });
        await ensureServices();
        await Faq.createIndexes();
        for (const idx of await target.indexes()) {
            if (idx.unique &&
                idx.name &&
                idx.key["id"] === 1 &&
                Object.keys(idx.key).length === 1)
                await target.dropIndex(idx.name);
        }
        for (const doc of updates) {
            const { _id, question, answer, order, isActive, serviceId } = doc;
            await target.updateOne({ _id }, { $set: { question, answer, order, isActive, serviceId } });
        }
        if (inserts.length)
            await Faq.insertMany(inserts);
        console.log("Total FAQs:", await target.countDocuments());
    }
}
finally {
    await mongoose.disconnect();
}
//# sourceMappingURL=faqs.js.map