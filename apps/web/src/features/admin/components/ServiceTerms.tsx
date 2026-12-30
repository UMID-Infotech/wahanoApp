import {
  marginInput,
  marginQuote,
} from "../../../../../../packages/utils/pricing.js";
import { useState } from "react";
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
type Draft = Terms & { marginText?: string };
export function useServiceTerms(initial: Service) {
  const [draft, set] = useState<Draft | null>(null);
  const terms: Draft = draft ?? initial;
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
  const changed = fields.some(([key]) => terms[key] !== initial[key]);
  function validatePricing() {
    if (!changed && draft === null) return;
    for (const [key] of fields) {
      const value = terms[key];
      const max =
        key === "gstPercent"
          ? 100
          : key === "validityDays"
            ? 36500
            : 1000000000;
      if (
        value == null ||
        !Number.isFinite(value) ||
        value < (key === "validityDays" ? 1 : 0) ||
        value > max ||
        (key !== "gstPercent" && !Number.isSafeInteger(value))
      )
        throw new Error("Enter valid margin, cost, GST and validity.");
    }
  }
  function confirmPrice() {
    return (
      !changed ||
      window.confirm(
        "Save pricing for " +
          (initial.name || "this service") +
          "?\nPrevious · " +
          describe(initial) +
          "\nNew · " +
          describe(terms) +
          "\nExisting purchases keep their original terms.",
      )
    );
  }
  const editor = (
    <>
      {fields.map(([key, title, factor]) => (
        <label key={key} className="grid gap-1 text-sm">
          {title}
          <Input
            type="number"
            step={key === "validityDays" ? 1 : 0.01}
            min={key === "validityDays" ? 1 : 0}
            max={
              key === "gstPercent"
                ? 100
                : key === "validityDays"
                  ? 36500
                  : 10000000
            }
            required={fields.some(([k]) => terms[k] != null)}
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
      {terms.pricePaise != null && terms.gstPercent != null && (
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
    </>
  );
  const values = Object.fromEntries(fields.map(([key]) => [key, terms[key]]));
  return {
    editor,
    confirmPrice,
    validatePricing,
    values,
    shouldSavePricing: changed,
    historyPath: initial._id ? "services/" + initial._id : "",
  };
}
