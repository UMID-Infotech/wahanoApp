// Video IDs stay fixed. Only labels are stored in MongoDB.
import mongoose from "mongoose";
import { promises as fs } from "node:fs";
import path from "node:path";
import { EDUCATION_CATEGORY_IDS, } from "./EducationVideo.js";
// Same names as the categories in apps/web/src/shared/data/education.json
export const DEFAULT_EDUCATION_CATEGORIES = [
    {
        id: "protection",
        label: { hinglish: "Protection", hi: "सुरक्षा", en: "Protection" },
    },
    {
        id: "benefits",
        label: { hinglish: "Benefits", hi: "लाभ", en: "Benefits" },
    },
    {
        id: "claim-process",
        label: {
            hinglish: "Claim Process",
            hi: "क्लेम प्रक्रिया",
            en: "Claim Process",
        },
    },
    {
        id: "real-stories",
        label: {
            hinglish: "Real Stories",
            hi: "असली कहानियां",
            en: "Real Stories",
        },
    },
];
const STORE_FILE = process.env["EDUCATION_CATEGORIES_FILE"]?.trim() ||
    path.resolve(process.cwd(), "server", "data", "educationCategories.json");
const isRecord = (value) => typeof value === "object" && value !== null;
const cleanText = (value, fallback) => typeof value === "string" && value.trim() ? value.trim() : fallback;
// Defaults + whatever the admin has saved, always in the fixed category order
const mergeWithDefaults = (saved) => {
    const savedById = new Map();
    if (Array.isArray(saved)) {
        for (const item of saved) {
            if (isRecord(item) &&
                typeof item["id"] === "string" &&
                isRecord(item["label"])) {
                savedById.set(item["id"], item["label"]);
            }
        }
    }
    return DEFAULT_EDUCATION_CATEGORIES.map((category) => {
        const label = savedById.get(category.id);
        return {
            id: category.id,
            label: {
                hinglish: cleanText(label?.["hinglish"], category.label.hinglish),
                hi: cleanText(label?.["hi"], category.label.hi),
                en: cleanText(label?.["en"], category.label.en),
            },
        };
    });
};
const labels = () => mongoose.connection.collection("educationCategorySettings");
const key = { _id: "labels" };
export async function readEducationCategories() {
    const stored = await labels().findOne(key);
    if (stored)
        return mergeWithDefaults(stored.categories);
    let raw;
    try {
        raw = await fs.readFile(STORE_FILE, "utf8");
    }
    catch (error) {
        if (error.code === "ENOENT" &&
            !process.env.EDUCATION_CATEGORIES_FILE)
            return mergeWithDefaults([]);
        throw error;
    }
    const parsed = JSON.parse(raw);
    if (!isRecord(parsed) || !Array.isArray(parsed.categories))
        throw new Error("Invalid legacy education category file");
    const categories = mergeWithDefaults(parsed.categories);
    await labels().updateOne(key, { $setOnInsert: { categories } }, { upsert: true });
    return mergeWithDefaults((await labels().findOne(key))?.categories);
}
export async function saveEducationCategories(categories) {
    const clean = mergeWithDefaults(categories);
    await labels().updateOne(key, { $set: { categories: clean } }, { upsert: true });
    return clean;
}
export const isEducationCategoryId = (value) => EDUCATION_CATEGORY_IDS.includes(value);
//# sourceMappingURL=educationCategoryStore.js.map