export function productId(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0
    ? value
    : null;
}
// A saved value is authoritative. Never replace an invalid snapshot with another product.
export function mappedProduct(
  slug: string,
  saved: unknown,
  map: Record<string, number>,
) {
  if (saved !== undefined && saved !== null) return productId(saved);
  if (Object.prototype.hasOwnProperty.call(map, slug))
    return productId(map[slug]);
  return slug === "lots247-safar-suraksha" ? 157 : null;
}
export function coverage(
  a: {
    lawyered: {
      status: string;
      hasSubscription?: boolean;
      planId: number | null;
    };
    plan: { providerPlanId?: number };
    activatedAt?: Date;
    expiresAt?: Date;
  },
  now = new Date(),
) {
  const l = a.lawyered;
  if (l.status === "failed" || l.status === "skipped") return "attention";
  if (l.status !== "synced") return "pending";
  if (a.plan.providerPlanId != null && l.planId !== a.plan.providerPlanId)
    return "attention";
  if (l.hasSubscription === false || (!l.hasSubscription && !a.activatedAt))
    return "pending";
  if (a.activatedAt && a.expiresAt && a.expiresAt <= a.activatedAt)
    return "attention";
  if (a.expiresAt && a.expiresAt <= now) return "expired";
  return a.activatedAt && a.activatedAt > now ? "scheduled" : "active";
}
