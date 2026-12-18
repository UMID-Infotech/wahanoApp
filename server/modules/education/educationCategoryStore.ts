// Video IDs stay fixed. Only labels are stored in MongoDB.
import mongoose from "mongoose";
import { promises as fs } from "node:fs";
import path from "node:path";

import {
  EDUCATION_CATEGORY_IDS,
  type EducationCategoryId,
  type ILocalizedText,
} from "./EducationVideo.js";

export interface EducationCategory {
  id: EducationCategoryId;
  label: ILocalizedText;
}

// Same names as the categories in apps/web/src/shared/data/education.json
export const DEFAULT_EDUCATION_CATEGORIES: readonly EducationCategory[] = [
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

const STORE_FILE =
  process.env["EDUCATION_CATEGORIES_FILE"]?.trim() ||
  path.resolve(process.cwd(), "server", "data", "educationCategories.json");

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const cleanText = (value: unknown, fallback: string): string =>
  typeof value === "string" && value.trim() ? value.trim() : fallback;

// Defaults + whatever the admin has saved, always in the fixed category order
const mergeWithDefaults = (saved: unknown): EducationCategory[] => {
  const savedById = new Map<string, Record<string, unknown>>();

  if (Array.isArray(saved)) {
    for (const item of saved) {
      if (
        isRecord(item) &&
        typeof item["id"] === "string" &&
        isRecord(item["label"])
      ) {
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

const labels = () =>
  mongoose.connection.collection<{
    _id: string;
    categories: EducationCategory[];
  }>("educationCategorySettings");
const key = { _id: "labels" };
export async function readEducationCategories(): Promise<EducationCategory[]> {
  const stored = await labels().findOne(key);
  if (stored) return mergeWithDefaults(stored.categories);
  let raw: string;
  try {
    raw = await fs.readFile(STORE_FILE, "utf8");
  } catch (error) {
    if (
      (error as NodeJS.ErrnoException).code === "ENOENT" &&
      !process.env.EDUCATION_CATEGORIES_FILE
    )
      return mergeWithDefaults([]);
    throw error;
  }
  const parsed: unknown = JSON.parse(raw);
  if (!isRecord(parsed) || !Array.isArray(parsed.categories))
    throw new Error("Invalid legacy education category file");
  const categories = mergeWithDefaults(parsed.categories);
  await labels().updateOne(
    key,
    { $setOnInsert: { categories } },
    { upsert: true },
  );
  return mergeWithDefaults((await labels().findOne(key))?.categories);
}
export async function saveEducationCategories(categories: EducationCategory[]) {
  const clean = mergeWithDefaults(categories);
  await labels().updateOne(
    key,
    { $set: { categories: clean } },
    { upsert: true },
  );
  return clean;
}
export const isEducationCategoryId = (
  value: string,
): value is EducationCategoryId =>
  (EDUCATION_CATEGORY_IDS as readonly string[]).includes(value);
