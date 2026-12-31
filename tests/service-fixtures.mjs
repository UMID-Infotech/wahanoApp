import Service from "../server/modules/services/Service.ts";

export async function ensureServices() {
  await Service.init();
  for (const row of [
    {
      code: "SAFAR_SURAKSHA",
      slug: "wahano-safar-suraksha",
      name: "Wahano Safar Suraksha",
      serviceType: "third_party",
      isActive: true,
      displayOrder: 1,
    },
    {
      code: "REVIEW_RATING",
      slug: "wahano-review-rating",
      name: "Wahano Review & Rating",
      serviceType: "wahano",
      isActive: false,
      displayOrder: 2,
    },
  ]) {
    await Service.updateOne(
      { code: row.code },
      { $setOnInsert: row },
      { upsert: true },
    );
  }
}

// Isolated integration tests only: explicit synthetic rule data.
export async function baseline() {
  const { Rules } = await import("../server/modules/operations/models.ts");
  const defaults = testRules;
  await Rules.init();
  await Rules.updateOne(
    { version: 1 },
    {
      $setOnInsert: {
        version: 1,
        effectiveAt: new Date(),
        ...defaults.commission,
        ...defaults.wallet,
        ...defaults.review,
        bonusTarget: 0,
        bonusPaise: 0,
      },
    },
    { upsert: true, timestamps: false },
  );
}

export const testRules = {
  commission: {
    agentPaise: 10000,
    franchisePaise: 20000,
    target: 100,
    aboveTargetPaise: 30000,
  },
  wallet: {
    spendPaise: 10000,
    coins: 1,
    coinPaise: 100,
    unlockMonths: 6,
    minCoins: 0,
    maxPercent: 100,
    expiryMonths: 0,
    autoRedeem: true,
  },
  review: { dailyReviews: 1, perRide: 1, visibilityMinutes: 30, trialRides: 6 },
};
