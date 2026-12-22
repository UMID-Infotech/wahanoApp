// Never create an empty replacement beside a collection with existing purchases.
export const collectionNames = {
  plans: ["insuranceplans", "safar_suraksha_plans", "services_and_plans"],
  applications: ["insuranceapplications", "safar_suraksha_applications"],
} as const;
export function resolveCollections(existing: Set<string>) {
  function pick(names: readonly string[]) {
    const found = names.filter((name) => existing.has(name));
    if (found.length > 1)
      throw Error(
        "Conflicting collections: " +
          found.join(", ") +
          ". Reconcile before continuing.",
      );
    return found[0] ?? names[names.length - 1]!;
  }
  return {
    plans: pick(collectionNames.plans),
    applications: pick(collectionNames.applications),
  };
}
