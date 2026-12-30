import type { TermsAcceptance } from "@/shared/api/website";
//
// The "Buy Plan" form opened from the "Buy Plan" button on a plan card:
//   1. Your details (the fields of Lawyered's Register Subscriber API: first name, last name,
//      phone, email, business name, business type)
//   2. Review + choose plan     3. Checkout (coupon + payment)
// After the payment the order is complete. The server then registers the driver on Lawyered.
// The plan from the clicked card is pre-selected; the dropdown in step 2 lists every active plan
// from the database.
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import type { AuthUser } from "@/shared/types/auth";

import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";
import { ApiError, apiRequest } from "@/shared/api/api";
import { getSafarSurakshaPlans } from "@/services/third-party/safar-suraksha/api/safarSurakshaPlanService";
import {
  createSafarSurakshaApplication,
  createPaymentOrder,
  cancelWallet,
  verifyPayment,
  type CouponResult,
  type PlacedApplication,
  type VerifyPaymentInput,
} from "@/services/third-party/safar-suraksha/api/safarSurakshaApplicationService";

import { COPY } from "./copy";
import {
  PaymentCancelledError,
  PaymentFailedError,
  loadRazorpay,
  openRazorpayCheckout,
} from "@/core/payments/razorpay";
import { OrderSuccess } from "./OrderSuccess";
import { StepCheckout } from "./StepCheckout";
import { StepDriver } from "./StepDriver";
import { StepIndicator } from "./StepIndicator";
import { StepReview } from "./StepReview";
import {
  EMPTY_DRIVER,
  FIELD_ORDER,
  cleanDriver,
  fullName,
  validateDriver,
  type DriverErrors,
  type DriverField,
  type DriverForm,
} from "./validation";

type Step = 1 | 2 | 3;

const FIELD_IDS: Record<DriverField, string> = {
  firstName: "gi-first-name",
  lastName: "gi-last-name",
  phone: "gi-phone",
  email: "gi-email",
  businessName: "gi-business-name",
  businessType: "gi-business-type",
};

const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

// The old 4-step form kept a paid order in sessionStorage so a refresh could bring the person
// back to its documents step. That step is gone; remove anything an earlier visit left behind.
const OLD_PENDING_STORAGE_KEY = "wahano-pending-details";

export function SafarSurakshaCheckout({
  slug,
  checkoutUser,
  allowedPlanSlugs,
}: {
  slug: string;
  checkoutUser?: AuthUser;
  allowedPlanSlugs?: string[];
}) {
  const { getText } = useSafarSurakshaText();

  const [step, setStep] = useState<Step>(1);
  const [driver, setDriver] = useState<DriverForm>(() => {
    if (!checkoutUser) return EMPTY_DRIVER;
    const names =
      checkoutUser.name === "Driver" ? [] : checkoutUser.name.split(/\s+/);
    return {
      ...EMPTY_DRIVER,
      firstName: names[0] ?? "",
      lastName: names.slice(1).join(" "),
      phone: (checkoutUser.phone ?? "").replace(/\D/g, "").slice(-10),
      email: checkoutUser.email.endsWith("@driver.invalid")
        ? ""
        : checkoutUser.email,
    };
  });
  const [contactBusy, setContactBusy] = useState(false);
  const [contactError, setContactError] = useState("");
  const [errors, setErrors] = useState<DriverErrors>({});

  // null = the person has not touched the dropdown, so the plan from the URL is used
  const [chosenPlanId, setChosenPlanId] = useState<string | null>(null);
  const [planError, setPlanError] = useState(false);

  const [coupon, setCoupon] = useState<CouponResult | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [pendingProof, setPendingProof] = useState<VerifyPaymentInput>();
  async function retryConfirmation() {
    if (!pendingProof || isPlacing) return;
    setIsPlacing(true);
    try {
      const placed = await verifyPayment(pendingProof);
      setApplication(placed);
      setPendingProof(undefined);
    } catch {
      setOrderError(
        "Payment confirmation pending. Do not pay again. Reference: " +
          pendingProof.razorpayPaymentId,
      );
    } finally {
      setIsPlacing(false);
    }
  }

  // The order is paid and saved: shown as the final "Order received" page
  const [application, setApplication] = useState<PlacedApplication | null>(
    null,
  );

  useEffect(() => {
    try {
      sessionStorage.removeItem(OLD_PENDING_STORAGE_KEY);
    } catch {
      // Storage can be blocked (private mode); nothing to clean then
    }
  }, []);

  const {
    data: plans = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ["safar-suraksha-plans", !!checkoutUser],
    queryFn: () => getSafarSurakshaPlans(!!checkoutUser),
  });

  // The server already returns only active plans; this is just a safety net.
  const activePlans = plans.filter(
    (plan) =>
      plan.status === "active" &&
      (!allowedPlanSlugs || allowedPlanSlugs.includes(plan.slug)),
  );

  const planFromUrl = activePlans.find((plan) => plan.slug === slug);
  const selectedPlanId = chosenPlanId ?? planFromUrl?._id ?? "";
  const selectedPlan = activePlans.find((plan) => plan._id === selectedPlanId);

  const plansState = isPending ? "loading" : isError ? "error" : "ready";

  const goTo = (next: Step) => {
    setStep(next);
    scrollToTop();
  };

  const handleDriverChange = (field: DriverField, value: string) => {
    setDriver((current) => ({ ...current, [field]: value }));
    setErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current,
    );
  };

  const handleDriverNext = async () => {
    if (contactBusy) return;
    setContactError("");
    const found = validateDriver(driver);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      // Bring the first invalid field into focus (important on small screens)
      const firstInvalid = FIELD_ORDER.find((field) => found[field]);
      if (firstInvalid)
        document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      return;
    }

    if (checkoutUser) {
      setContactBusy(true);
      try {
        await apiRequest("/api/driver/profile/checkout-contact", {
          method: "POST",
          body: {
            name: fullName(driver),
            email: driver.email.trim(),
          },
        });
      } catch (e) {
        setContactError(
          e instanceof Error ? e.message : "Unable to link purchase details.",
        );
        return;
      } finally {
        setContactBusy(false);
      }
    }
    goTo(2);
  };

  const handlePlanChange = (planId: string) => {
    setChosenPlanId(planId);
    setPlanError(false);
    // A coupon was calculated for the old plan price — it has to be applied again
    setCoupon(null);
  };

  const handleReviewNext = () => {
    if (!selectedPlan) {
      setPlanError(true);
      document.getElementById("gi-plan")?.focus();
      return;
    }

    setOrderError("");
    goTo(3);
  };

  const handlePlaceOrder = async (
    walletVersion: string,
    useWallet: boolean,
    termsAcceptance: TermsAcceptance,
  ) => {
    if (!selectedPlan || isPlacing || pendingProof) return;

    setOrderError("");
    setIsPlacing(true);

    // Set once the money has been taken, so a later problem can show the payment id
    let paidPaymentId = "";
    let report: { reportToken: string; orderId: string } | undefined;
    let reserved: string | undefined;

    try {
      const payload = {
        termsAcceptance,
        ...(checkoutUser ? { channel: "mobile" as const } : {}),
        driver: cleanDriver(driver),
        walletVersion,
        useWallet,
        planId: selectedPlan._id,
        ...(coupon ? { couponCode: coupon.coupon.code } : {}),
      };

      // The server works out the amount (plan price - coupon) and creates the Razorpay order
      const order = await createPaymentOrder(payload);

      reserved = order.checkout;
      let placed: PlacedApplication;

      if (!order.paymentRequired || !order.payment) {
        // Total is ₹0 after the coupon — nothing to pay
        placed = await createSafarSurakshaApplication({
          ...payload,
          ...(!order.checkout && crypto.randomUUID
            ? { freeKey: crypto.randomUUID() }
            : {}),
          checkout: order.checkout,
        });
      } else {
        const details = order.payment;
        if (order.reportToken)
          report = { reportToken: order.reportToken, orderId: details.orderId };

        if (!(await loadRazorpay())) {
          setOrderError(getText(COPY.errors.paymentScript));
          return;
        }

        const paid = await openRazorpayCheckout({
          keyId: details.keyId,
          orderId: details.orderId,
          amount: details.amount,
          currency: details.currency,
          description: getText(selectedPlan.name),
          prefill: {
            name: fullName(driver),
            email: driver.email,
            phone: driver.phone,
          },
        });

        paidPaymentId = paid.razorpayPaymentId;

        // The server checks the signature + amount with Razorpay and only then saves the order
        const proof = { ...payload, ...paid };
        setPendingProof(proof);
        placed = await verifyPayment(proof);
        setPendingProof(undefined);
      }

      // Paid and saved: the order is complete, check provider activation separately
      reserved = undefined;
      setApplication(placed);

      return;
    } catch (error) {
      if (report && !paidPaymentId)
        void apiRequest("/api/safar-suraksha/applications/payment-attempt", {
          method: "POST",
          body: {
            ...report,
            dismissed: error instanceof PaymentCancelledError,
            paymentId:
              error instanceof PaymentFailedError ? error.paymentId : undefined,
          },
        }).catch(() => undefined);
      if (error instanceof PaymentCancelledError) {
        setOrderError(getText(COPY.errors.paymentCancelled));
      } else if (error instanceof PaymentFailedError) {
        setOrderError(
          `${getText(COPY.errors.paymentFailed)} ${error.message}`.trim(),
        );
      } else if (
        paidPaymentId &&
        !(error instanceof ApiError && error.status === 400)
      ) {
        // Money was taken but we could not confirm the order (e.g. network dropped)
        setOrderError(
          `${getText(COPY.errors.paymentUnconfirmed)} (${paidPaymentId})`,
        );
      } else {
        // 400 = a problem the person can fix (e.g. coupon no longer valid) — show the server's message
        setOrderError(
          error instanceof ApiError &&
            (error.status === 400 ||
              error.status === 409 ||
              error.status === 401 ||
              error.status === 502)
            ? error.message
            : getText(COPY.errors.orderGeneric),
        );
      }
    } finally {
      if (reserved && !paidPaymentId)
        await cancelWallet(reserved).catch(() => undefined);
      setIsPlacing(false);
    }
  };

  const stepLabels = [
    getText(COPY.steps.driver),
    getText(COPY.steps.review),
    getText(COPY.steps.checkout),
  ];

  if (
    !application &&
    !pendingProof &&
    !isPending &&
    !isError &&
    (!planFromUrl || planFromUrl.purchaseEnabled === false)
  )
    return (
      <div className="mx-auto max-w-xl p-10 text-center">
        <p>
          {planFromUrl?.comingSoon
            ? "Coming soon"
            : "This plan is unavailable for new purchases."}
        </p>
        <a href="/wahano-safar-suraksha" className="underline">
          Back to services
        </a>
      </div>
    );
  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-5 sm:px-6 sm:pt-8 lg:pb-20">
      <Link
        to="/wahano-safar-suraksha"
        hash="wahano-safar-suraksha-plans"
        className="inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" />
        {getText(COPY.back)}
      </Link>

      <h1 className="mt-4 text-[2rem] font-black leading-[1.1] tracking-[-0.04em] text-ink sm:text-4xl">
        {getText(COPY.title)}
      </h1>
      <p className="mt-2 text-sm leading-6 text-copy-600 sm:text-base">
        {getText(COPY.subtitle)}
      </p>

      <div className="mt-6 rounded-[24px] border border-copy-200 bg-paper p-4 shadow-lg shadow-copy-200/40 sm:p-7">
        {application ? (
          <OrderSuccess application={application} />
        ) : pendingProof ? (
          <section className="space-y-4" role="status">
            <h2 className="text-xl font-bold">Payment confirmation pending</h2>
            <p>Do not pay again. Reference: {pendingProof.razorpayPaymentId}</p>
            {!!orderError && <p>{orderError}</p>}
            <button
              type="button"
              disabled={isPlacing}
              className="rounded-lg bg-brand-800 px-4 py-3 font-bold text-white"
              onClick={() => void retryConfirmation()}
            >
              {isPlacing ? "Checking payment…" : "Retry payment confirmation"}
            </button>
          </section>
        ) : (
          <>
            <StepIndicator current={step} labels={stepLabels} />

            <div className="mt-7 border-t border-copy-100 pt-6">
              {step === 1 && (
                <StepDriver
                  driver={driver}
                  errors={errors}
                  onChange={handleDriverChange}
                  onNext={() => void handleDriverNext()}
                  phoneLocked={!!checkoutUser}
                  busy={contactBusy}
                />
              )}

              {step === 1 && contactError && (
                <p role="alert" className="mt-3 text-sm text-red-700">
                  {contactError}
                </p>
              )}
              {step === 2 && (
                <StepReview
                  driver={driver}
                  plans={activePlans}
                  plansState={plansState}
                  selectedPlanId={selectedPlanId}
                  planError={planError}
                  onPlanChange={handlePlanChange}
                  onEdit={() => goTo(1)}
                  onBack={() => goTo(1)}
                  onNext={handleReviewNext}
                />
              )}

              {step === 3 && selectedPlan && (
                <StepCheckout
                  driver={driver}
                  plan={selectedPlan}
                  coupon={coupon}
                  onCouponChange={setCoupon}
                  isPlacing={isPlacing}
                  orderError={orderError}
                  onBack={() => goTo(2)}
                  mobile={!!checkoutUser}
                  onPlaceOrder={handlePlaceOrder}
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
