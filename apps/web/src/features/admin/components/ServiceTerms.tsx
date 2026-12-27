import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { apiRequest } from "@/shared/api/api";
import { getAdminSafarSurakshaPlans } from "@/shared/api/safarSurakshaPlanService";
import type { Service } from "@/shared/api/serviceMaster";
import { Input } from "@/shared/components/ui/input";
import { money } from "../purchases";
const fields = [
  ["pricePaise", "Selling price (₹)", 100],
  ["costPaise", "Service purchase cost (₹)", 100],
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
    "Price " +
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
async function load(code: string): Promise<Plan[]> {
  if (code === "SAFAR_SURAKSHA")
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
        validityDays:
          p.validityDays ??
          { month: 30, quarter: 90, year: 365 }[p.price.period ?? "year"],
        gstPercent: p.price.gstPercent ?? 0,
        isPlaceholder: p.price.isPlaceholder === true,
        needsPricingConfirmation:
          p.price.isPlaceholder === true || p.validityDays == null,
      }));
  if (code !== "REVIEW_RATING") return [];
  const { plans } = await apiRequest<{ plans: Rate[] }>(review);
  return plans.map((p) => ({
    ...p,
    id: p._id,
    validityDays: p.days,
    active: !!p.active,
  }));
}
export function useServiceTerms(initial: Service) {
  const query = useQuery({
    queryKey: ["service-terms", initial.code],
    enabled: !!initial.builtIn,
    queryFn: () => load(initial.code),
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  const [id, select] = useState("");
  const plans = query.data ?? [];
  const plan =
    plans.find((p) => p.id === id) ?? plans.find((p) => p.active) ?? plans[0];
  const base = initial.builtIn ? plan : initial;
  const [draft, set] = useState<Terms | null>(null);
  const terms = draft ?? base ?? {};
  const changed = !!base && fields.some(([k]) => terms[k] !== base[k]);
  const module = !initial.builtIn
    ? "services"
    : initial.code === "SAFAR_SURAKSHA"
      ? "plans"
      : "review-prices";
  const needsConfirmation =
    module === "plans" && plan?.needsPricingConfirmation === true;
  const shouldSavePricing = changed || needsConfirmation;
  const target = initial.builtIn ? plan?.id : initial._id;
  function confirmPrice() {
    return (
      !shouldSavePricing ||
      window.confirm(
        "Save pricing for " +
          (plan?.name || initial.name || "this service") +
          "?\n" +
          (initial._id ? "Previous · " + describe(base ?? {}) + "\n" : "") +
          "New · " +
          describe(
            module === "plans" ? { ...terms, isPlaceholder: false } : terms,
          ) +
          (needsConfirmation
            ? "\nConfirm the final selling price and save the displayed validity."
            : "") +
          "\nExisting purchases keep their original terms.",
      )
    );
  }
  async function savePlan() {
    if (!shouldSavePricing || !plan) return;
    const { pricePaise, costPaise, gstPercent, validityDays } = terms;
    const body = {
      pricePaise,
      costPaise,
      gstPercent,
      updatedAt: plan.updatedAt,
    };
    if (module === "plans")
      await apiRequest(safar + plan.id + "/pricing", {
        method: "PATCH",
        body: { ...body, validityDays, confirmFinalPrice: true },
      });
    else
      await apiRequest(review + "/" + plan.id, {
        method: "PUT",
        body: {
          ...body,
          days: validityDays,
          name: plan.name,
          active: plan.active,
        },
      });
  }
  const editor = (
    <>
      {initial.builtIn && (
        <div className="sm:col-span-2">
          {query.isPending ? (
            <p>Loading plans…</p>
          ) : query.error ? (
            <button type="button" onClick={() => void query.refetch()}>
              Plans unavailable · Retry
            </button>
          ) : !plan ? (
            <p>
              No plans yet. Add a plan in{" "}
              {module === "plans" ? "Plans & Services" : "Plans & pricing"}.
            </p>
          ) : (
            <label className="grid gap-1 text-sm">
              Select plan
              <select
                className="w-full rounded-lg border bg-card p-2"
                value={plan.id}
                onChange={(e) => {
                  if (
                    changed &&
                    !window.confirm(
                      "Discard unsaved price changes and switch plans?",
                    )
                  )
                    return;
                  set(null);
                  select(e.target.value);
                }}
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.validityDays} days
                    {p.providerPlanId ? " · Lawyered #" + p.providerPlanId : ""}
                    {p.active ? "" : " · Inactive"}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}
      {needsConfirmation && (
        <p className="rounded-lg bg-muted p-3 text-sm sm:col-span-2">
          This plan needs final pricing or validity confirmation. Review the
          values below and save changes to publish them.
        </p>
      )}
      {fields.map(([key, title, factor]) => (
        <label key={key} className="grid gap-1 text-sm">
          {title}
          <Input
            key={target ?? "empty"}
            type="number"
            disabled={!base}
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
              shouldSavePricing ||
              (!initial.builtIn && fields.some(([k]) => terms[k] != null))
            }
            defaultValue={terms[key] == null ? "" : terms[key] / factor}
            onChange={(e) =>
              set({
                ...terms,
                [key]:
                  e.target.value === ""
                    ? undefined
                    : factor === 100
                      ? Math.round(Number(e.target.value) * 100)
                      : Number(e.target.value),
              })
            }
          />
        </label>
      ))}
      {terms.pricePaise != null && (
        <p className="rounded-lg bg-muted p-3 text-sm sm:col-span-2">
          Payable{" "}
          {money(
            (terms.pricePaise +
              Math.round((terms.pricePaise * (terms.gstPercent ?? 0)) / 100)) /
              100,
          )}{" "}
          · Margin before commission{" "}
          {money(
            terms.costPaise == null
              ? undefined
              : (terms.pricePaise - terms.costPaise) / 100,
          )}
        </p>
      )}
    </>
  );
  const values = Object.fromEntries(fields.map(([key]) => [key, terms[key]]));
  return {
    editor,
    confirmPrice,
    savePlan,
    values,
    historyPath: target ? module + "/" + target : "",
  };
}
