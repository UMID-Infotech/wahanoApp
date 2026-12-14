//
// Standalone script that imports the plans from
// src/features/website/safar-suraksha/data/plans.json into the "safar_suraksha_plans" collection.
// It is NOT run by server.ts — run it manually from the project root:
//
//   npm run seed:plans
//
// Safe to re-run: plans are matched by their `slug`. Existing plans are left untouched
// (so edits / deletions made from the admin panel are not overwritten by old JSON
// content), and only missing ones are inserted.
//
// Image paths in the JSON (e.g. /safar-suraksha/images/plans/plan-hero.png) are kept as they
// are — those files are served from the /public folder. Only plans added from the admin
// panel are uploaded to ImageKit.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import mongoose from "mongoose";

import connectDB from "../config/db.js";
import SafarSurakshaPlan, {
  PLAN_ICONS,
  type ILocalizedText,
  type IPlanBenefit,
  type PlanIcon,
  type PricePeriod,
} from "../modules/safar-suraksha/SafarSurakshaPlan.js";

interface PlansJsonPlan {
  id?: string;
  slug: string;
  status?: string;
  featured?: boolean;
  provider: { name: string };
  name: ILocalizedText;
  tagline: ILocalizedText;
  audience: ILocalizedText;
  summary: ILocalizedText;
  image?: { card?: string; hero?: string };
  price: {
    amount: number;
    currency?: string;
    period: PricePeriod;
    isPlaceholder?: boolean;
  };
  highlights: Array<{ icon: string; text: ILocalizedText }>;
  benefits?: IPlanBenefit[];
  ctas: {
    explore: { label: ILocalizedText };
    purchase: { label: ILocalizedText };
  };
}

interface PlansJson {
  plans: PlansJsonPlan[];
}

const PLANS_JSON_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../src/features/website/safar-suraksha/data/plans.json",
);

const readPlansJson = (): PlansJson => {
  const parsed = JSON.parse(
    readFileSync(PLANS_JSON_PATH, "utf-8"),
  ) as Partial<PlansJson>;

  if (!Array.isArray(parsed.plans)) {
    throw new Error(`"plans" array not found in ${PLANS_JSON_PATH}`);
  }

  return parsed as PlansJson;
};

const seedSafarSurakshaPlans = async (): Promise<void> => {
  try {
    const { plans } = readPlansJson();

    await connectDB();

    let created = 0;
    let skipped = 0;

    for (const plan of plans) {
      const exists = await SafarSurakshaPlan.exists({ slug: plan.slug });

      if (exists) {
        console.log(`Skipped (already exists): ${plan.slug}`);
        skipped += 1;
        continue;
      }

      if (!plan.image?.card) {
        throw new Error(`Plan "${plan.slug}" has no image.card in plans.json`);
      }

      await SafarSurakshaPlan.create({
        slug: plan.slug,
        status: plan.status === "inactive" ? "inactive" : "active",
        featured: Boolean(plan.featured),
        provider: { name: plan.provider.name },
        name: plan.name,
        tagline: plan.tagline,
        audience: plan.audience,
        summary: plan.summary,
        image: {
          card: plan.image.card,
          hero: plan.image.hero ?? "",
        },
        price: {
          amount: plan.price.amount,
          currency: "INR",
          period: plan.price.period,
          isPlaceholder: Boolean(plan.price.isPlaceholder),
        },
        highlights: plan.highlights.map((highlight) => ({
          // Unknown icons fall back to the default shield icon
          icon: ((PLAN_ICONS as readonly string[]).includes(highlight.icon)
            ? highlight.icon
            : "shield") as PlanIcon,
          text: highlight.text,
        })),
        benefits: (plan.benefits ?? []).map((benefit) => ({
          id: benefit.id,
          title: benefit.title,
        })),
        ctas: {
          explore: { label: plan.ctas.explore.label },
          purchase: { label: plan.ctas.purchase.label },
        },
      });

      created += 1;
      console.log(`Created: ${plan.slug}`);
    }

    console.log(
      `\nDone. Created: ${created}, skipped: ${skipped}, total in file: ${plans.length}`,
    );

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(
      "Error seeding Safar Suraksha plans:",
      error instanceof Error ? error.message : error,
    );
    await mongoose.disconnect();
    process.exit(1);
  }
};

void seedSafarSurakshaPlans();
