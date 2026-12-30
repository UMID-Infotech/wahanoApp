import {
  marginInput,
  marginQuote,
} from "../../../../../../packages/utils/pricing.js";
import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { apiRequest } from "@/shared/api/api";
import { getAdminSafarSurakshaPlans } from "@/shared/api/safarSurakshaPlanService";
import type { Service } from "@/shared/api/serviceMaster";
import { Input } from "@/shared/components/ui/input";
import { money } from "../purchases";
const fields = [
  ["pricePaise", "Wahano margin (₹)", 100],
  ["costPaise", "Cost to Wahano (₹, GST included)", 100],
  ["gstPercent", "GST (%)", 1],
  ["validityDays", "Validity (days)", 1],
] as const;
export type Terms = Pick<Service, (typeof fields)[number][0]> & {
  isPlaceholder?: boolean;
};
type Plan = Terms & {
  providerPlanId?: number;
  needsPricingConfirmation?: boolean;
  id: string;
  name: string;
  active: boolean;
  updatedAt: string;
};
type Draft = Terms & { marginText?: string; name?: string; active?: boolean };
const NEW_PLAN = "__new_review_plan__";
type Rate = Terms & {
  _id: string;
  name: string;
  days: number;
  active: boolean;
  updatedAt: string;
};
const safar = "/api/admin/safar-suraksha/plans/";
const review = "/api/admin/review-prices";
export function describe(t: Terms) {
  return (
    "Invoice base " +
    money(t.pricePaise == null ? undefined : t.pricePaise / 100) +
    " · Cost " +
    money(t.costPaise == null ? undefined : t.costPaise / 100) +
    " · GST " +
    (t.gstPercent ?? "—") +
    "% · " +
    (t.validityDays ?? "—") +
    " days" +
    (t.isPlaceholder === undefined
      ? ""
      : t.isPlaceholder
        ? " · Indicative price"
        : " · Final price")
  );
}
export function usesPlanPricing(service: Service) {
  return (
    service.integration === "lawyered" || service.integration === "subscription"
  );
}
async function load(service: Service): Promise<Plan[]> {
  if (service.integration === "lawyered")
    return (await getAdminSafarSurakshaPlans())
      .filter((p) => !p.serviceCode || p.serviceCode === "SAFAR_SURAKSHA")
      .map((p) => ({
        id: p._id,
        name: p.name.en,
        ...(p.providerPlanId != null
          ? { providerPlanId: p.providerPlanId }
          : {}),
        active: p.status === "active",
        updatedAt: p.updatedAt,
        pricePaise: Math.round(p.price.amount * 100),
        ...(p.purchaseCostPaise != null
          ? { costPaise: p.purchaseCostPaise }
          : {}),
        ...(p.validityDays != null ? { validityDays: p.validityDays } : {}),
        ...(p.price.gstPercent != null
          ? { gstPercent: p.price.gstPercent }
          : {}),
        isPlaceholder: p.price.isPlaceholder === true,
        needsPricingConfirmation:
          p.price.isPlaceholder === true ||
          p.validityDays == null ||
          p.price.gstPercent == null ||
          p.purchaseCostPaise == null,
      }));
  if (service.integration !== "subscription") return [];
  const { plans } = await apiRequest<{ plans: Rate[] }>(review);
  return plans.map((p) => ({
    ...p,
    id: p._id,
    validityDays: p.days,
    active: !!p.active,
  }));
}
export function useServicePlans(initial: Service) {
  return useQuery({
    queryKey: ["service-terms", initial._id, initial.integration],
    enabled: usesPlanPricing(initial) && !!initial._id,
    queryFn: () => load(initial),
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
export function useServiceTerms(initial: Service, canCreateReview = true) {
  const query = useServicePlans(initial);
  const [id, select] = useState("");
  const [draft, set] = useState<Draft | null>(null);
  const [saving, lock] = useState(false);
  const savingRef = useRef(false);
  const [feedback, notice] = useState("");
  const [failure, fail] = useState("");
  const [refreshRequired, requireRefresh] = useState(false);
  const plans = query.data ?? [];
  const reviewService = initial.integration === "subscription";
  const newPlan = !!(
    reviewService &&
    canCreateReview &&
    query.data &&
    !query.error &&
    (id === NEW_PLAN || !plans.length)
  );
  const plan = newPlan
    ? undefined
    : (plans.find((p) => p.id === id) ??
      plans.find((p) => p.active) ??
      plans[0]);
  const base = usesPlanPricing(initial) ? plan : initial;
  const terms: Draft = draft ?? base ?? {};
  const margin =
    terms.marginText ??
    marginInput(terms.pricePaise, terms.costPaise, terms.gstPercent);
  function changePricing(key: (typeof fields)[number][0], value: string) {
    const next = { ...terms };
    if (key === "validityDays") {
      if (value === "") delete next.validityDays;
      else next.validityDays = Number(value);
      set(next);
      return;
    }
    next.marginText = key === "pricePaise" ? value : margin;
    if (key === "costPaise") {
      if (value === "") delete next.costPaise;
      else next.costPaise = Math.round(Number(value) * 100);
    }
    if (key === "gstPercent") {
      if (value === "") delete next.gstPercent;
      else next.gstPercent = Number(value);
    }
    const quote =
      next.marginText && next.costPaise != null && next.gstPercent != null
        ? marginQuote(
            next.costPaise,
            Math.round(Number(next.marginText) * 100),
            next.gstPercent,
          )
        : undefined;
    if (quote) next.pricePaise = quote.base;
    else delete next.pricePaise;
    set(next);
  }
  const changed = newPlan
    ? draft !== null
    : !!base &&
      (fields.some(([k]) => terms[k] !== base[k]) ||
        (!!reviewService &&
          !!plan &&
          ((terms.name ?? plan.name) !== plan.name ||
            (terms.active ?? plan.active) !== plan.active)));
  const module = !usesPlanPricing(initial)
    ? "services"
    : initial.integration === "lawyered"
      ? "plans"
      : "review-prices";
  const needsConfirmation =
    module === "plans" && plan?.needsPricingConfirmation === true;
  const complete = fields.every(([key]) => terms[key] != null);
  const shouldSavePricing = changed || (needsConfirmation && complete);
  const name = terms.name ?? plan?.name ?? "";
  const active = terms.active ?? plan?.active ?? false;
  function validatePricing(explicitCreate = false) {
    if (
      (refreshRequired || (usesPlanPricing(initial) && query.error)) &&
      (shouldSavePricing || explicitCreate)
    )
      throw new Error("Reload plans before retrying pricing.");
    if (!shouldSavePricing && !explicitCreate) return;
    if (newPlan && !explicitCreate)
      throw new Error(
        "Use Create plan to save the new subscription, or discard the draft.",
      );
    if (reviewService && (!name.trim() || name.trim().length > 120))
      throw new Error("Enter a plan name (up to 120 characters).");
    if (!complete)
      throw new Error(
        "Enter margin, cost, GST and validity before saving pricing.",
      );
    for (const [key] of fields) {
      const value = terms[key]!;
      const max =
        key === "gstPercent"
          ? 100
          : key === "validityDays"
            ? 36500
            : 1000000000;
      if (
        !Number.isFinite(value) ||
        value < (key === "validityDays" ? 1 : 0) ||
        value > max ||
        (key !== "gstPercent" && !Number.isSafeInteger(value))
      )
        throw new Error("Check the pricing amounts, GST and validity.");
    }
  }
  const target = usesPlanPricing(initial) ? plan?.id : initial._id;
  function confirmPrice(explicitCreate = false) {
    return (
      (!shouldSavePricing && !explicitCreate) ||
      window.confirm(
        (newPlan ? "Create plan " : "Save pricing for ") +
          (name || plan?.name || initial.name || "this service") +
          "?\n" +
          (base && initial._id ? "Previous · " + describe(base) + "\n" : "") +
          "New · " +
          describe(
            module === "plans" ? { ...terms, isPlaceholder: false } : terms,
          ) +
          (needsConfirmation
            ? "\nConfirm the final selling price and save the displayed validity."
            : "") +
          (reviewService
            ? "\nPlan status: " + (active ? "Active" : "Inactive")
            : "") +
          "\nExisting purchases keep their original terms.",
      )
    );
  }
  async function savePlan(explicitCreate = false) {
    if ((!shouldSavePricing && !explicitCreate) || !usesPlanPricing(initial))
      return false;
    if (!plan && !newPlan)
      throw new Error("Select a plan before saving pricing.");
    validatePricing(explicitCreate);
    const { pricePaise, costPaise, gstPercent, validityDays } = terms;
    const body = {
      pricePaise,
      costPaise,
      gstPercent,
      updatedAt: plan?.updatedAt,
    };
    if (module === "plans") {
      if (!plan) throw new Error("Select a Safar plan.");
      const response = await apiRequest<{
        plan: {
          _id: string;
          updatedAt: string;
          price: { amount: number; gstPercent: number; isPlaceholder: boolean };
          purchaseCostPaise: number;
          validityDays: number;
        };
      }>(safar + plan.id + "/pricing", {
        method: "PATCH",
        body: { ...body, validityDays, confirmFinalPrice: true },
      });
      const saved = response?.plan;
      if (
        saved?._id !== plan.id ||
        !saved.updatedAt ||
        Math.round(saved.price?.amount * 100) !== pricePaise ||
        saved.price?.gstPercent !== gstPercent ||
        saved.price?.isPlaceholder !== false ||
        saved.purchaseCostPaise !== costPaise ||
        saved.validityDays !== validityDays
      )
        throw new Error(
          "Pricing response could not be verified. Reopen the service before retrying.",
        );
    } else {
      if (!plan && !newPlan) throw new Error("Select a Review plan.");
      const response = await apiRequest<{ plan: Rate }>(
        newPlan ? review : review + "/" + plan!.id,
        {
          method: newPlan ? "POST" : "PUT",
          body: {
            ...body,
            days: validityDays,
            name: name.trim(),
            active,
          },
        },
      );
      const saved = response?.plan;
      if (
        !saved?._id ||
        (!newPlan && saved._id !== plan!.id) ||
        !saved.updatedAt ||
        saved.pricePaise !== pricePaise ||
        saved.costPaise !== costPaise ||
        saved.gstPercent !== gstPercent ||
        saved.days !== validityDays ||
        saved.name !== name.trim() ||
        saved.active !== active
      )
        throw new Error(
          "Pricing response could not be verified. Reload plans before retrying.",
        );
      select(saved._id);
      return saved._id;
    }
    return plan!.id;
  }
  function choose(next: string) {
    if (changed && !window.confirm("Discard unsaved plan changes?")) return;
    set(null);
    select(next);
    fail("");
    notice("");
  }
  async function reloadPlans() {
    const result = await query.refetch();
    if (result.isError) {
      fail("Unable to reload plans. Retry before saving pricing.");
      return;
    }
    requireRefresh(false);
    set(null);
    fail("");
    notice("");
    // An uncertain create could have succeeded: inspect the refreshed plan list.
    if (id === NEW_PLAN) select("");
  }
  async function saveInline() {
    if (savingRef.current || refreshRequired) return;
    try {
      validatePricing(newPlan);
      if (!confirmPrice(newPlan)) return;
    } catch (error) {
      fail(
        error instanceof Error ? error.message : "Check the pricing fields.",
      );
      return;
    }
    savingRef.current = true;
    lock(true);
    fail("");
    notice("");
    try {
      const savedId = await savePlan(newPlan);
      if (!savedId) return;
      // Never retry a create just because the subsequent GET failed.
      set(null);
      requireRefresh(true);
      const result = await query.refetch();
      const persisted = result.data?.find((p) => p.id === savedId);
      if (
        result.isError ||
        !persisted ||
        persisted.name !== name.trim() ||
        persisted.active !== active ||
        fields.some(([key]) => persisted[key] !== terms[key])
      ) {
        fail(
          "Plan saved. Reload plans to verify the record before making another change.",
        );
        return;
      }
      requireRefresh(false);
      notice(newPlan ? "Subscription plan created." : "Plan pricing saved.");
    } catch (error) {
      requireRefresh(true);
      fail(
        (error instanceof Error ? error.message : "Unable to save pricing.") +
          " Reload plans to check the current record before retrying.",
      );
    } finally {
      savingRef.current = false;
      lock(false);
    }
  }
  const editor = (
    <>
      {usesPlanPricing(initial) && (
        <div className="sm:col-span-2">
          {query.isPending ? (
            <p>Loading plans…</p>
          ) : query.error || refreshRequired ? (
            <button
              type="button"
              onClick={() => void reloadPlans()}
              disabled={saving}
            >
              Reload plans
            </button>
          ) : (
            <>
              {(plans.length > 0 || newPlan) && (
                <label className="grid gap-1 text-sm">
                  Select plan
                  <select
                    className="w-full rounded-lg border bg-card p-2"
                    value={newPlan ? NEW_PLAN : (plan?.id ?? "")}
                    disabled={saving}
                    onChange={(e) => choose(e.target.value)}
                  >
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ·{" "}
                        {p.validityDays == null
                          ? "Validity not configured"
                          : p.validityDays + " days"}
                        {p.providerPlanId
                          ? " · Lawyered #" + p.providerPlanId
                          : ""}
                        {p.active ? "" : " · Inactive"}
                      </option>
                    ))}
                    {reviewService && canCreateReview && (
                      <option value={NEW_PLAN}>
                        Create new subscription plan
                      </option>
                    )}
                  </select>
                </label>
              )}
              {!plan && !newPlan && module === "plans" && (
                <p className="text-sm text-muted-foreground">
                  No provider-linked plan is available for pricing.
                </p>
              )}
              {!plan && !newPlan && reviewService && (
                <p className="text-sm text-muted-foreground">
                  Creating subscription plans requires pricing permission.
                </p>
              )}
            </>
          )}
        </div>
      )}
      {needsConfirmation && (
        <p className="rounded-lg bg-muted p-3 text-sm sm:col-span-2">
          This plan needs final pricing or validity confirmation. Missing values
          are not configured; enter them explicitly before confirming the price.
        </p>
      )}
      {reviewService &&
        (plan || newPlan) &&
        !refreshRequired &&
        !query.error && (
          <>
            <label className="grid gap-1 text-sm sm:col-span-2">
              Plan name
              <Input
                value={name}
                maxLength={120}
                disabled={saving}
                placeholder="Enter plan name"
                onChange={(e) => set({ ...terms, name: e.target.value })}
              />
            </label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={active}
                disabled={saving}
                onChange={(e) => set({ ...terms, active: e.target.checked })}
              />
              Active plan
            </label>
          </>
        )}
      {(base || newPlan) &&
        !refreshRequired &&
        !query.error &&
        fields.map(([key, title, factor]) => (
          <label key={key} className="grid gap-1 text-sm">
            {title}
            <Input
              key={target ?? "empty"}
              type="number"
              disabled={saving || (!base && !newPlan)}
              step={key === "validityDays" ? 1 : 0.01}
              min={key === "validityDays" ? 1 : 0}
              max={
                key === "gstPercent"
                  ? 100
                  : key === "validityDays"
                    ? 36500
                    : 10000000
              }
              required={
                (shouldSavePricing && !newPlan) ||
                (!usesPlanPricing(initial) &&
                  fields.some(([k]) => terms[k] != null))
              }
              value={
                key === "pricePaise"
                  ? margin === ""
                    ? ""
                    : Number(margin)
                  : terms[key] == null
                    ? ""
                    : terms[key] / factor
              }
              placeholder="Not configured"
              onChange={(e) => changePricing(key, e.target.value)}
            />
          </label>
        ))}
      {terms.pricePaise != null &&
        terms.gstPercent != null &&
        !refreshRequired && (
          <p className="rounded-lg bg-muted p-3 text-sm sm:col-span-2">
            Payable{" "}
            {money(
              (terms.pricePaise +
                Math.round((terms.pricePaise * terms.gstPercent) / 100)) /
                100,
            )}{" "}
            · Margin before commission{" "}
            {money(terms.costPaise == null ? undefined : Number(margin))}
            {terms.costPaise != null && margin !== "" && (
              <>
                {" "}
                · Estimated GST on margin{" "}
                {money(
                  (marginQuote(
                    terms.costPaise,
                    Math.round(Number(margin) * 100),
                    terms.gstPercent,
                  )?.estimatedTax ?? 0) / 100,
                )}{" "}
                · Margin including GST{" "}
                {money(
                  (terms.pricePaise +
                    Math.round((terms.pricePaise * terms.gstPercent) / 100) -
                    terms.costPaise) /
                    100,
                )}
              </>
            )}
          </p>
        )}
      {reviewService &&
        (plan || newPlan) &&
        !refreshRequired &&
        !query.error && (
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button
              type="button"
              disabled={saving || (!newPlan && !changed)}
              onClick={() => void saveInline()}
            >
              {saving
                ? "Saving…"
                : newPlan
                  ? "Create plan"
                  : "Save plan pricing"}
            </Button>
            {draft && (
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => {
                  set(null);
                  fail("");
                  notice("");
                }}
              >
                Discard plan changes
              </Button>
            )}
          </div>
        )}
      {feedback && (
        <p role="status" className="text-sm sm:col-span-2">
          {feedback}
        </p>
      )}
      {failure && (
        <p role="alert" className="text-sm text-danger sm:col-span-2">
          {failure}
        </p>
      )}
    </>
  );
  const values = Object.fromEntries(fields.map(([key]) => [key, terms[key]]));
  return {
    editor,
    saving,
    confirmPrice,
    validatePricing,
    shouldSavePricing,
    savePlan,
    values,
    historyPath: target ? module + "/" + target : "",
  };
}
