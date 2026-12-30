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
