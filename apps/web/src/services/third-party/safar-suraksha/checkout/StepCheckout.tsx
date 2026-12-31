import { usePaymentTerms } from "@/features/website/ServiceContent";
import type { TermsAcceptance } from "@/shared/api/website";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/shared/context/AuthContext";
import { cleanDriver } from "./validation";
//
// Step 3 — checkout: all details, the selected plan, a coupon box with an "Apply coupon"
// button beside it, the price breakdown and the "Place order" button.
import { AlertCircle, ArrowLeft, CheckCircle2, Tag, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";
import { ApiError } from "@/shared/api/api";
import type { SafarSurakshaPlan } from "@/services/third-party/safar-suraksha/api/safarSurakshaPlanService";
import {
  validateCoupon,
  previewWallet,
  type CouponResult,
  type DriverDetails,
} from "@/services/third-party/safar-suraksha/api/safarSurakshaApplicationService";

import { COPY } from "./copy";
import {
  formatRupees,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "./fieldUtils";
import { DriverSummary, PlanSummary } from "./StepReview";

interface StepCheckoutProps {
  driver: DriverDetails;
  plan: SafarSurakshaPlan;
  coupon: CouponResult | null;
  onCouponChange: (coupon: CouponResult | null) => void;
  isPlacing: boolean;
  orderError: string;
  onBack: () => void;
  mobile?: boolean;
  onPlaceOrder: (
    version: string,
    useWallet: boolean,
    termsAcceptance: TermsAcceptance,
  ) => Promise<void>;
}

// "GST" label (kept here so the shared copy file does not need to change)
const GST_LABEL = { hinglish: "GST", hi: "जीएसटी", en: "GST" };

// Same rounding rule as the server (2 decimals)
const roundMoney = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export function StepCheckout({
  driver,
  plan,
  coupon,
  onCouponChange,
  isPlacing,
  orderError,
  onBack,
  onPlaceOrder,
  mobile = false,
}: StepCheckoutProps) {
  const { getText, language } = useSafarSurakshaText();
  const terms = usePaymentTerms(language);

  const { user, status } = useAuth();
  const useWallet = user?.role === "driver";
  const {
    data: quote,
    error: quoteError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["wallet-quote", user?.id, plan._id, coupon?.coupon.code, driver],
    queryFn: () =>
      previewWallet({
        ...(mobile ? { channel: "mobile" as const } : {}),
        driver: cleanDriver(driver),
        planId: plan._id,
        couponCode: coupon?.coupon.code,
        useWallet,
      }),
    enabled: status !== "loading" && !isPlacing,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [code, setCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [isApplying, setIsApplying] = useState(false);

  const handleApply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isApplying || coupon) return;

    const trimmed = code.trim();

    if (!trimmed) {
      setCouponError(getText(COPY.errors.couponEmpty));
      return;
    }

    setCouponError("");
    setIsApplying(true);

    try {
      onCouponChange(
        await validateCoupon(trimmed, plan._id, driver.phone, mobile),
      );
    } catch (error) {
      // The server's message ("expired", "minimum plan price", ...) is shown as-is for coupon problems
      setCouponError(
        error instanceof ApiError && error.status === 400
          ? error.message
          : getText(COPY.errors.couponGeneric),
      );
    } finally {
      setIsApplying(false);
    }
  };

  // The discount is worked out by the server; it can never be more than the plan price.
  // GST is charged on the price after the discount: total payable = (price - discount) + GST.
  // (The server works out the same amount again before taking the payment.)
  const discountAmount = coupon
    ? Math.min(coupon.coupon.discountAmount, plan.price.amount)
    : 0;
  const taxableAmount = Math.max(
    roundMoney(plan.price.amount - discountAmount),
    0,
  );
  const gstPercent = plan.price.gstPercent ?? 0;
  const gstAmount =
    quote?.gst ?? roundMoney((taxableAmount * gstPercent) / 100);
  const totalPayable = quote?.total ?? roundMoney(taxableAmount + gstAmount);

  const handleRemove = () => {
    onCouponChange(null);
    setCode("");
    setCouponError("");
  };

  return (
    <div>
      <h2 className="text-xl font-black leading-tight tracking-[-0.02em] text-ink sm:text-2xl">
        {getText(COPY.checkoutStep.title)}
      </h2>
      <p className="mt-1.5 text-sm leading-6 text-copy-600">
        {getText(COPY.checkoutStep.text)}
      </p>

      <section className="mt-5 rounded-2xl border border-copy-200 p-4 sm:p-5">
        <h3 className="text-base font-black text-ink">
          {getText(COPY.checkoutStep.driverTitle)}
        </h3>
        <div className="mt-2">
          <DriverSummary driver={driver} />
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-copy-200 p-4 sm:p-5">
        <h3 className="mb-3 text-base font-black text-ink">
          {getText(COPY.checkoutStep.planTitle)}
        </h3>
        <PlanSummary plan={plan} />
      </section>

      {/* Coupon: input with the Apply button beside it */}
      <section className="mt-4 rounded-2xl border border-copy-200 p-4 sm:p-5">
        <h3 className="text-base font-black text-ink">
          {getText(COPY.checkoutStep.couponTitle)}
        </h3>

        <form
          onSubmit={handleApply}
          noValidate
          className="mt-3 flex flex-col gap-3 sm:flex-row"
        >
          <div
            className={`flex flex-1 items-center gap-3 rounded-xl border bg-copy-50 px-4 transition-all duration-300 focus-within:bg-paper focus-within:ring-4 ${
              couponError
                ? "border-danger-400 focus-within:border-danger-500 focus-within:ring-danger-100"
                : "border-copy-200 focus-within:border-brand-500 focus-within:ring-brand-100"
            }`}
          >
            <Tag className="h-4 w-4 shrink-0 text-copy-400" />
            <input
              type="text"
              value={coupon ? coupon.coupon.code : code}
              onChange={(event) => {
                setCode(
                  event.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9_-]/g, "")
                    .slice(0, 30),
                );
                setCouponError("");
              }}
              disabled={Boolean(coupon) || isApplying || isPlacing}
              autoComplete="off"
              autoCapitalize="characters"
              enterKeyHint="go"
              placeholder={getText(COPY.checkoutStep.couponPlaceholder)}
              aria-label={getText(COPY.checkoutStep.couponTitle)}
              aria-invalid={Boolean(couponError)}
              aria-describedby={couponError ? "gi-coupon-error" : undefined}
              className={`${inputClass} uppercase`}
            />
          </div>

          <button
            type="submit"
            disabled={Boolean(coupon) || isApplying || isPlacing}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-copy-900 px-5 text-sm font-black text-paper transition hover:bg-copy-800 focus:outline-none focus:ring-4 focus:ring-copy-200 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isApplying
              ? getText(COPY.checkoutStep.applying)
              : coupon
                ? getText(COPY.checkoutStep.applied)
                : getText(COPY.checkoutStep.applyCoupon)}
          </button>
        </form>

        {couponError && (
          <p
            id="gi-coupon-error"
            role="alert"
            className="mt-2 text-xs font-semibold text-danger-600"
          >
            {couponError}
          </p>
        )}

        {coupon && (
          <div className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-success-200 bg-success-50 p-3">
            <div className="flex min-w-0 items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-600" />
              <div className="min-w-0">
                <p className="text-sm font-black text-success-800">
                  {getText(COPY.checkoutStep.couponApplied)}:{" "}
                  {coupon.coupon.code}
                </p>
                <p className="mt-0.5 text-xs leading-5 text-success-700">
                  {getText(COPY.checkoutStep.couponAppliedNote)}{" "}
                  <span className="font-black">
                    (−{formatRupees(discountAmount)})
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRemove}
              disabled={isPlacing}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-black text-success-800 transition hover:bg-success-100 focus:outline-none focus:ring-4 focus:ring-success-100 disabled:opacity-60"
            >
              <X className="h-3.5 w-3.5" />
              {getText(COPY.checkoutStep.removeCoupon)}
            </button>
          </div>
        )}
      </section>

      {/* Price breakdown */}
      <section className="mt-4 rounded-2xl border border-copy-200 p-4 sm:p-5">
        <h3 className="text-base font-black text-ink">
          {getText(COPY.checkoutStep.priceTitle)}
        </h3>

        <div className="mt-3 flex items-center justify-between gap-4 text-sm font-bold text-copy-700">
          <span>{getText(COPY.checkoutStep.subtotal)}</span>
          <span>{formatRupees(plan.price.amount)}</span>
        </div>

        {coupon && (
          <div className="mt-2 flex items-center justify-between gap-4 text-sm font-bold text-success-700">
            <span>
              {getText(COPY.checkoutStep.discount)} ({coupon.coupon.code})
            </span>
            <span>−{formatRupees(discountAmount)}</span>
          </div>
        )}

        {!!quote?.spent && (
          <div className="mt-2 flex justify-between text-sm font-semibold text-success-800">
            <span>
              {getText({
                en: "Wallet coins",
                hi: "वॉलेट कॉइन",
                hinglish: "Wallet coins",
              })}{" "}
              ({quote.spent})
            </span>
            <span>−{formatRupees(quote.discount / 100)}</span>
          </div>
        )}
        <div className="mt-2 flex items-center justify-between gap-4 text-sm font-bold text-copy-700">
          <span>
            {getText(GST_LABEL)} ({gstPercent}%)
          </span>
          <span>+{formatRupees(gstAmount)}</span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-4 border-t border-copy-100 pt-3">
          <span className="text-base font-black text-ink">
            {getText(COPY.checkoutStep.total)}
          </span>
          <span className="text-2xl font-black tracking-tight text-ink">
            {formatRupees(totalPayable)}
          </span>
        </div>
        {quoteError ? (
          <div role="alert" className="mt-3 text-sm text-danger-800">
            {quoteError.message}{" "}
            <button
              type="button"
              className="underline"
              onClick={() => void refetch()}
            >
              Retry
            </button>
          </div>
        ) : (
          !!quote?.credit && (
            <p className="mt-3 text-sm font-medium text-primary">
              {getText({
                en: "Coins after successful payment",
                hi: "भुगतान के बाद मिलने वाले कॉइन",
                hinglish: "Payment ke baad milne wale coins",
              })}{" "}
              · {quote.credit}
            </p>
          )
        )}
      </section>

      {orderError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-danger-200 bg-danger-50 px-3.5 py-3 text-sm font-semibold leading-5 text-danger-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{orderError}</span>
        </div>
      )}

      {terms.field}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={isPlacing}
          className={secondaryButtonClass}
        >
          <ArrowLeft className="h-4 w-4" />
          {getText(COPY.reviewStep.back)}
        </button>

        <button
          type="button"
          onClick={async () => {
            if (quote) {
              if (terms.value)
                await onPlaceOrder(quote.version, useWallet, terms.value);
              void refetch();
            }
          }}
          disabled={
            !terms.value ||
            isPlacing ||
            isApplying ||
            !quote ||
            !!quoteError ||
            isFetching
          }
          className={primaryButtonClass}
        >
          {isPlacing
            ? getText(COPY.checkoutStep.placing)
            : totalPayable > 0
              ? `${getText(COPY.checkoutStep.payNow)} · ${formatRupees(totalPayable)}`
              : getText(COPY.checkoutStep.placeOrder)}
        </button>
      </div>

      <p className="mt-3 text-center text-xs leading-5 text-copy-500">
        {getText(COPY.checkoutStep.note)}
      </p>
    </div>
  );
}
