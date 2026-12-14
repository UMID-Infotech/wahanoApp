// wahano-insurance/server/services/educationCategoryStore.ts
//
// The education video categories (Protection, Benefits, Claim Process, Real Stories).
//
// The category IDS are fixed (they are what each video stores, see EDUCATION_CATEGORY_IDS in
// models/EducationVideo.ts), so nothing about categories is added to the database. Only the
// display NAMES (Hinglish / Hindi / English) can be edited by the admin, and the edited names
// are kept in a small JSON file: server/data/educationCategories.json
// (override the location with the EDUCATION_CATEGORIES_FILE environment variable).
//
// If the file does not exist yet (or a category is missing from it) the defaults below are used.
import { promises as fs } from "node:fs";
import path from "node:path";

import {
  EDUCATION_CATEGORY_IDS,
  type EducationCategoryId,
  type ILocalizedText,
} from "../models/EducationVideo.js";

export interface EducationCategory {
  id: EducationCategoryId;
  label: ILocalizedText;
}

// Same names as the categories in src/insurance/data/home/education.json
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

export const readEducationCategories = async (): Promise<
  EducationCategory[]
> => {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf-8");
    const parsed: unknown = JSON.parse(raw);

    return mergeWithDefaults(
      isRecord(parsed) ? parsed["categories"] : undefined,
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      console.error(
        "Could not read education categories file, using defaults:",
        error,
      );
    }

    return mergeWithDefaults(undefined);
  }
};

export const saveEducationCategories = async (
  categories: EducationCategory[],
): Promise<EducationCategory[]> => {
  const clean = mergeWithDefaults(categories);

  await fs.mkdir(path.dirname(STORE_FILE), { recursive: true });

  // Write to a temp file first, then rename, so a crash can never leave a half-written file
  const tempFile = `${STORE_FILE}.tmp`;

  await fs.writeFile(
    tempFile,
    JSON.stringify({ categories: clean }, null, 2),
    "utf-8",
  );
  await fs.rename(tempFile, STORE_FILE);

  return clean;
};

export const isEducationCategoryId = (
  value: string,
): value is EducationCategoryId =>
  (EDUCATION_CATEGORY_IDS as readonly string[]).includes(value);
