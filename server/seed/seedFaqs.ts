// wahano-insurance/server/seed/seedFaqs.ts
//
// Standalone script that imports src/data/faqs.json into the "faqs" collection.
// It is NOT run by server.ts — run it manually from the project root:
//
//   npm run seed:faqs
//
// Safe to re-run: FAQs are matched by their `id`. Existing FAQs are left
// untouched (so edits / deletions made from the admin panel are not overwritten
// by old JSON content), and only missing ones are inserted.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import mongoose from "mongoose";

import connectDB from "../config/db.js";
import Faq from "../models/Faq.js";

interface FaqJsonItem {
  id: string;
  question: string;
  answer: string;
}

interface FaqJson {
  label?: string;
  heading?: string;
  items: FaqJsonItem[];
}

const FAQS_JSON_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../src/data/faqs.json",
);

const readFaqsJson = (): FaqJson => {
  const parsed = JSON.parse(
    readFileSync(FAQS_JSON_PATH, "utf-8"),
  ) as Partial<FaqJson>;

  if (!Array.isArray(parsed.items)) {
    throw new Error(`"items" array not found in ${FAQS_JSON_PATH}`);
  }

  return parsed as FaqJson;
};

const seedFaqs = async (): Promise<void> => {
  try {
    const { items } = readFaqsJson();

    await connectDB();

    // Continue numbering after the FAQs that already exist
    const last = await Faq.findOne().sort({ order: -1 }).select("order");
    let nextOrder = (last?.order ?? -1) + 1;

    let created = 0;
    let skipped = 0;

    for (const item of items) {
      const exists = await Faq.exists({ id: item.id });

      if (exists) {
        console.log(`Skipped (already exists): ${item.id}`);
        skipped += 1;
        continue;
      }

      await Faq.create({
        id: item.id,
        question: item.question,
        answer: item.answer,
        order: nextOrder,
      });

      nextOrder += 1;
      created += 1;
      console.log(`Created: ${item.id}`);
    }

    console.log(
      `\nDone. Created: ${created}, skipped: ${skipped}, total in file: ${items.length}`,
    );

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(
      "Error seeding FAQs:",
      error instanceof Error ? error.message : error,
    );
    await mongoose.disconnect();
    process.exit(1);
  }
};

void seedFaqs();
