// wahano-insurance/server/seed/seedCoupons.ts
//
// Standalone script that adds a few demo coupons for the insurance checkout.
// It is NOT run by server.ts — run it manually from the project root:
//
//   npx tsx server/seed/seedCoupons.ts      (or add "seed:coupons" to package.json scripts)
//
// Coupons are matched by code; existing ones are skipped, so it is safe to re-run.
// DEV ONLY: replace these with your real coupons before going to production.

import mongoose from "mongoose";

import connectDB from "../config/db.js";
import Coupon, { type ICoupon } from "../models/Coupon.js";

type SeedCoupon = Pick<ICoupon, "code" | "description" | "discountType" | "discountValue"> &
  Partial<Pick<ICoupon, "maxDiscount" | "minOrderAmount" | "expiresAt" | "usageLimit">>;

const seedData: SeedCoupon[] = [
  {
    code: "WELCOME10",
    description: "10% off your first protection plan (up to ₹500)",
    discountType: "percent",
    discountValue: 10,
    maxDiscount: 500,
  },
  {
    code: "FLAT100",
    description: "₹100 off on plans of ₹500 or more",
    discountType: "flat",
    discountValue: 100,
    minOrderAmount: 500,
  },
  {
    code: "DRIVER20",
    description: "20% off for the first 100 drivers (up to ₹1,000)",
    discountType: "percent",
    discountValue: 20,
    maxDiscount: 1000,
    usageLimit: 100,
  },
];

const seedCoupons = async (): Promise<void> => {
  try {
    await connectDB();

    for (const item of seedData) {
      const exists = await Coupon.exists({ code: item.code });

      if (exists) {
        console.log(`Skipped (already exists): ${item.code}`);
        continue;
      }

      await Coupon.create({ ...item, isActive: true });

      console.log(`Created coupon: ${item.code}`);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error seeding coupons:", error instanceof Error ? error.message : error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

void seedCoupons();