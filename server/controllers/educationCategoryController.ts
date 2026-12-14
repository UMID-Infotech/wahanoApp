// wahano-insurance/server/controllers/educationCategoryController.ts
//
// GET /api/education/categories         (public — /insurance Education tabs + admin video form)
// GET /api/admin/education-categories   (admin — the Category page)
// PUT /api/admin/education-categories   (admin — save the edited names)
//
// Only the NAMES can be edited. The category ids are fixed, because every video stores one.
import type { RequestHandler } from "express";

import { EDUCATION_CATEGORY_IDS } from "../models/EducationVideo.js";
import {
  isEducationCategoryId,
  readEducationCategories,
  saveEducationCategories,
  type EducationCategory,
} from "../services/educationCategoryStore.js";

const CATEGORY_NAME_MAX = 40;

class ValidationError extends Error {}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};

const readString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

export const getEducationCategories: RequestHandler = async (_req, res) => {
  try {
    const categories = await readEducationCategories();

    // Never let the browser or a proxy reuse an old copy: edited names must show up straight away
    res.set("Cache-Control", "no-store");

    res.status(200).json({ success: true, categories });
  } catch (error) {
    console.error("Get education categories error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

export const updateEducationCategories: RequestHandler = async (req, res) => {
  try {
    const list = asRecord(req.body)["categories"];

    if (!Array.isArray(list)) {
      throw new ValidationError("Invalid category data.");
    }

    const languages: Array<[keyof EducationCategory["label"], string]> = [
      ["hinglish", "Hinglish"],
      ["hi", "Hindi"],
      ["en", "English"],
    ];

    const seen = new Set<string>();
    const categories: EducationCategory[] = list.map((item) => {
      const record = asRecord(item);
      const id = readString(record["id"]);

      if (!isEducationCategoryId(id)) {
        throw new ValidationError("Unknown category.");
      }

      if (seen.has(id)) {
        throw new ValidationError("A category was sent twice.");
      }

      seen.add(id);

      const labelRecord = asRecord(record["label"]);
      const label = {
        hinglish: readString(labelRecord["hinglish"]),
        hi: readString(labelRecord["hi"]),
        en: readString(labelRecord["en"]),
      };

      for (const [key, languageName] of languages) {
        if (!label[key]) {
          throw new ValidationError(
            `Category name (${languageName}) is required.`,
          );
        }

        if (label[key].length > CATEGORY_NAME_MAX) {
          throw new ValidationError(
            `Category name (${languageName}) must be ${CATEGORY_NAME_MAX} characters or less.`,
          );
        }
      }

      return { id, label };
    });

    if (categories.length !== EDUCATION_CATEGORY_IDS.length) {
      throw new ValidationError("Every category must be included.");
    }

    const saved = await saveEducationCategories(categories);

    res.status(200).json({
      success: true,
      message: "Category names updated.",
      categories: saved,
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    console.error("Update education categories error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};
