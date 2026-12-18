//
// Step 2 — preview of the driver's details, plus the plan dropdown. The dropdown lists every
// active plan from the database; the plan whose "Buy Plan" button was clicked is pre-selected.
import { ArrowLeft, ArrowRight, Pencil, ShieldCheck } from "lucide-react";

import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";
import type { SafarSurakshaPlan } from "@/services/third-party/safar-suraksha/api/safarSurakshaPlanService";
import type { DriverDetails } from "@/services/third-party/safar-suraksha/api/safarSurakshaApplicationService";

import { COPY } from "./copy";
import { fullName } from "./validation";
import { DetailRow, Field } from "./fields";
import {
  formatRupees,
  inputClass,
  inputWrapperClass,
  primaryButtonClass,
  secondaryButtonClass,
  wrapperTone,
} from "./fieldUtils";

interface StepReviewProps {
  driver: DriverDetails;
  plans: SafarSurakshaPlan[];
  plansState: "loading" | "error" | "ready";
  selectedPlanId: string;
  planError: boolean;
  onPlanChange: (planId: string) => void;
  onEdit: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function DriverSummary({ driver }: { driver: DriverDetails }) {
  const { getText } = useSafarSurakshaText();

  return (
    <dl className="divide-y divide-copy-100">
      <DetailRow
        label={getText(COPY.fields.name.label)}
        value={fullName(driver)}
      />
      <DetailRow
        label={getText(COPY.fields.phone.label)}
        value={`+91 ${driver.phone}`}
      />
      <DetailRow
        label={getText(COPY.fields.email.label)}
        value={driver.email}
      />
      <DetailRow
        label={getText(COPY.fields.businessName.label)}
        value={driver.businessName}
      />
      <DetailRow
        label={getText(COPY.fields.businessType.label)}
        value={getText(
          COPY.fields.businessType.options[
            driver.businessType as keyof typeof COPY.fields.businessType.options
          ] ?? COPY.fields.businessType.options.individual,
        )}
      />
    </dl>
  );
}

export function PlanSummary({ plan }: { plan: SafarSurakshaPlan }) {
  const { getText } = useSafarSurakshaText();

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-3.5 sm:gap-4 sm:p-4">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-100 sm:h-20 sm:w-20">
        {plan.image.card ? (
          <img
            src={plan.image.card}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <ShieldCheck className="h-7 w-7 text-brand-600" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-black leading-5 text-ink">
          {getText(plan.name)}
        </p>
        <p className="mt-0.5 text-xs font-bold text-copy-500">
          {plan.provider.name}
        </p>
        <p className="mt-1.5 text-sm font-black text-brand-700">
          {formatRupees(plan.price.amount)}
          <span className="font-semibold text-copy-500">
            {" "}
            {plan.validityDays ? " · " + plan.validityDays + " days" : ""}
          </span>
        </p>
      </div>
    </div>
  );
}

export function StepReview({
  driver,
  plans,
  plansState,
  selectedPlanId,
  planError,
  onPlanChange,
  onEdit,
  onBack,
  onNext,
}: StepReviewProps) {
  const { getText } = useSafarSurakshaText();

  const selectedPlan = plans.find((plan) => plan._id === selectedPlanId);

  const planFeedback =
    plansState === "loading"
      ? getText(COPY.reviewStep.plansLoading)
      : plansState === "error"
        ? getText(COPY.reviewStep.plansError)
        : plans.length === 0
          ? getText(COPY.reviewStep.plansEmpty)
          : planError
            ? getText(COPY.errors.plan)
            : "";

  return (
    <div>
      <h2 className="text-xl font-black leading-tight tracking-[-0.02em] text-ink sm:text-2xl">
        {getText(COPY.reviewStep.title)}
      </h2>
      <p className="mt-1.5 text-sm leading-6 text-copy-600">
        {getText(COPY.reviewStep.text)}
      </p>

      {/* Driver details preview */}
      <section className="mt-5 rounded-2xl border border-copy-200 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-black text-ink">
            {getText(COPY.reviewStep.driverTitle)}
          </h3>

          <button
            type="button"
            onClick={onEdit}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-black text-brand-700 transition hover:bg-brand-50 focus:outline-none focus:ring-4 focus:ring-brand-100"
          >
            <Pencil className="h-3.5 w-3.5" />
            {getText(COPY.reviewStep.edit)}
          </button>
        </div>

        <div className="mt-2">
          <DriverSummary driver={driver} />
        </div>
      </section>

      {/* Plan dropdown (all active plans from the database) */}
      <section className="mt-4 rounded-2xl border border-copy-200 p-4 sm:p-5">
        <h3 className="text-base font-black text-ink">
          {getText(COPY.reviewStep.planTitle)}
        </h3>

        <div className="mt-3">
          <Field
            id="gi-plan"
            label={getText(COPY.reviewStep.planLabel)}
            error={planFeedback}
          >
            <div
              className={`${inputWrapperClass} ${wrapperTone(planError || plansState === "error")}`}
            >
              <select
                id="gi-plan"
                value={selectedPlanId}
                onChange={(event) => onPlanChange(event.target.value)}
                disabled={plansState !== "ready" || plans.length === 0}
                aria-invalid={planError}
                aria-describedby={planFeedback ? "gi-plan-error" : undefined}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="">
                  {getText(COPY.reviewStep.planPlaceholder)}
                </option>

                {plans.map((plan) => (
                  <option key={plan._id} value={plan._id}>
                    {getText(plan.name)} — {formatRupees(plan.price.amount)}
                  </option>
                ))}
              </select>
            </div>
          </Field>
        </div>

        {selectedPlan && (
          <div className="mt-4">
            <PlanSummary plan={selectedPlan} />
          </div>
        )}
      </section>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button type="button" onClick={onBack} className={secondaryButtonClass}>
          <ArrowLeft className="h-4 w-4" />
          {getText(COPY.reviewStep.back)}
        </button>

        <button type="button" onClick={onNext} className={primaryButtonClass}>
          {getText(COPY.reviewStep.next)}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
