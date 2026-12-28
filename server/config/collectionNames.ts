// All Safar plan reads/writes use the canonical collection after reconciliation.
export const collectionNames = {
  plans: ["insuranceplans", "safar_suraksha_plans", "services_and_plans"],
  applications: ["insuranceapplications", "safar_suraksha_applications"],
} as const;
export const canonicalPlanCollection = collectionNames.plans[2];
export const legacyPlanCollections = collectionNames.plans.slice(0, 2);

export function resolveCollections(
  existing: Set<string>,
  populatedLegacyPlans: ReadonlySet<string>,
) {
  const legacy = legacyPlanCollections.filter((name) =>
    populatedLegacyPlans.has(name),
  );
  if (legacy.length)
    throw Error(
      "Legacy Safar plan data detected in " +
        legacy.join(", ") +
        ". Reconcile into services_and_plans before starting. No legacy pricing fallback.",
    );
  const applications = collectionNames.applications.filter((name) =>
    existing.has(name),
  );
  if (applications.length > 1)
    throw Error(
      "Conflicting collections: " +
        applications.join(", ") +
        ". Reconcile before continuing.",
    );
  return {
    plans: canonicalPlanCollection,
    applications: applications[0] ?? collectionNames.applications[1],
  };
}
