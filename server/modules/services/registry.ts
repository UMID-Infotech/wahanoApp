// Server-owned capabilities. Add a provider only after its workflow is deployed.
export type Kind = "wahano" | "third_party";
interface Integration {
  key: string;
  name: string;
  kind: Kind;
  code?: string;
  destination: string;
  action: string;
}
export const registry: readonly Integration[] = [
  {
    key: "lawyered",
    name: "Lawyered · Safar Suraksha",
    kind: "third_party",
    code: "SAFAR_SURAKSHA",
    destination: "/wahano-safar-suraksha#wahano-safar-suraksha-plans",
    action: "View plans",
  },
  {
    key: "review",
    name: "Review & Rating",
    kind: "wahano",
    code: "REVIEW_RATING",
    destination: "/driver/subscriptions",
    action: "View subscriptions",
  },
  {
    key: "verification",
    name: "Verified Driver · Manual approval",
    kind: "wahano",
    destination: "/driver/verification",
    action: "Apply for verification",
  },
];
type RecordLike = {
  code: string;
  integration?: string | null;
  serviceType?: string | null;
  badgeRequests?: boolean | null;
  isActive?: boolean;
  purchaseEnabled?: boolean;
  comingSoon?: boolean;
};
export function configuration(
  s: RecordLike,
): {
  integration: string;
  serviceType: Kind;
  entry: Integration | undefined;
} | null {
  const fixed = registry.find((i) => i.code === s.code);
  const key =
    s.integration ?? fixed?.key ?? (s.badgeRequests ? "verification" : "none");
  const kind = s.serviceType ?? fixed?.kind ?? "wahano";
  const entry = registry.find((i) => i.key === key);
  if (kind !== "wahano" && kind !== "third_party") return null;
  if (fixed && fixed.key !== key) return null;
  if (
    key !== "none" &&
    (!entry || entry.kind !== kind || (entry.code && entry.code !== s.code))
  )
    return null;
  return { integration: key, serviceType: kind, entry };
}

export function actionFor(s: RecordLike) {
  const entry = configuration(s)?.entry;
  if (
    !entry ||
    !s.isActive ||
    s.comingSoon ||
    !s.purchaseEnabled ||
    (entry.key === "verification" && !s.badgeRequests)
  )
    return null;
  return { key: entry.key, label: entry.action, path: entry.destination };
}

export function externalProduct(
  plan: { providerPlanId?: number | null; slug: string },
  mapping: Record<string, number>,
) {
  const id =
    plan.providerPlanId ??
    (Object.hasOwn(mapping, plan.slug) ? mapping[plan.slug] : undefined);
  return typeof id === "number" && Number.isSafeInteger(id) && id > 0
    ? id
    : null;
}

// Resolve at read time so an old banner cannot keep advertising a paused workflow.
export function bannerDestination(
  link: string | undefined | null,
  owner: RecordLike | undefined,
) {
  if (link !== "/@service-action") return link ?? "";
  return owner ? (actionFor(owner)?.path ?? null) : null;
}
