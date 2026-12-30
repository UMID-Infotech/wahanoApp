// Synthetic records for the isolated local integration databases only.
export async function paymentConsent(serviceId) {
  const { Content } = await import("../server/modules/operations/models.ts");
  if (!Content.db.name.includes("test") || Content.db.host !== "127.0.0.1")
    throw Error("Local test DB required");
  const locale = "en";
  const payment = await Content.findOneAndUpdate(
    { _id: "000000000000000000000001", service: null, locale },
    { $setOnInsert: { "paymentTranslations.en": "Test payment terms" } },
    { new: true, upsert: true },
  );
  const service = await Content.create({
    service: serviceId,
    locale,
    terms: "Test service terms",
  });
  return {
    accepted: true,
    locale,
    serviceId: String(serviceId),
    paymentVersion: payment.updatedAt.toISOString(),
    serviceVersion: service.updatedAt.toISOString(),
  };
}
