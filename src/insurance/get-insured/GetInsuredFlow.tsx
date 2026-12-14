// wahano-insurance/src/insurance/get-insured/GetInsuredFlow.tsx
//
// The "Get insured" form opened from the "Get Insured" button on a plan card:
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

import { useInsuranceText } from "@/insurance/i18n/useInsuranceText";
import { ApiError } from "@/services/api";
import { getInsurancePlans } from "@/services/insurancePlanService";
import {
  createInsuranceApplication,
  createPaymentOrder,
  verifyPayment,
  type CouponResult,
  type PlacedApplication,
} from "@/services/insuranceApplicationService";

import { COPY } from "./copy";
import { loadCashfree, openCashfreeCheckout } from "./cashfree";
import {
  PaymentCancelledError,
  PaymentFailedError,
  loadRazorpay,
  openRazorpayCheckout,
} from "./razorpay";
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

// Where the customer goes once the payment is successful and the order is saved
const POST_PAYMENT_REDIRECT_URL = "https://staging-dashboard.lots247.in/login/wahano";

// The old 4-step form kept a paid order in sessionStorage so a refresh could bring the person
// back to its documents step. That step is gone; remove anything an earlier visit left behind.
const OLD_PENDING_STORAGE_KEY = "wahano-pending-details";

export function GetInsuredFlow({ slug }: { slug: string }) {
  const { getText } = useInsuranceText();

  const [step, setStep] = useState<Step>(1);
  const [driver, setDriver] = useState<DriverForm>(EMPTY_DRIVER);
  const [errors, setErrors] = useState<DriverErrors>({});

  // null = the person has not touched the dropdown, so the plan from the URL is used
  const [chosenPlanId, setChosenPlanId] = useState<string | null>(null);
  const [planError, setPlanError] = useState(false);

  const [coupon, setCoupon] = useState<CouponResult | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);
  const [orderError, setOrderError] = useState("");

  // The order is paid and saved: shown as the final "Order received" page
  const [application, setApplication] = useState<PlacedApplication | null>(null);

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
    queryKey: ["insurance-plans"],
    queryFn: getInsurancePlans,
  });

  // The server already returns only active plans; this is just a safety net.
  const activePlans = plans.filter((plan) => plan.status === "active");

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
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const handleDriverNext = () => {
    const found = validateDriver(driver);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      // Bring the first invalid field into focus (important on small screens)
      const firstInvalid = FIELD_ORDER.find((field) => found[field]);
      if (firstInvalid) document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      return;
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

  const handlePlaceOrder = async () => {
    if (!selectedPlan || isPlacing) return;

    setOrderError("");
    setIsPlacing(true);

    // Set once the money has been taken, so a later problem can show the payment id
    let paidPaymentId = "";

    try {
      const payload = {
        driver: cleanDriver(driver),
        planId: selectedPlan._id,
        ...(coupon ? { couponCode: coupon.coupon.code } : {}),
      };

      // The server works out the amount (plan price - coupon) and creates the gateway order (Razorpay or Cashfree)
      const order = await createPaymentOrder(payload);

      let placed: PlacedApplication;

      if (!order.paymentRequired || !order.payment) {
        // Total is ₹0 after the coupon — nothing to pay
        placed = await createInsuranceApplication(payload);
      } else {
        const details = order.payment;

        if (details.gateway === "cashfree") {
          if (!(await loadCashfree())) {
            setOrderError(getText(COPY.errors.paymentScript));
            return;
          }

          const paid = await openCashfreeCheckout({
            orderId: details.orderId,
            paymentSessionId: details.paymentSessionId,
            mode: details.mode,
          });

          // Remember the order id so a later problem can show it to the customer
          paidPaymentId = paid.cashfreeOrderId;

          // The server asks Cashfree whether the order is really paid, then saves the order
          placed = await verifyPayment({ ...payload, ...paid });
        } else {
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
            prefill: { name: fullName(driver), email: driver.email, phone: driver.phone },
          });

          paidPaymentId = paid.razorpayPaymentId;

          // The server checks the signature + amount with Razorpay and only then saves the order
          placed = await verifyPayment({ ...payload, ...paid });
        }
      }

      // Paid and saved: the order is complete, send the customer to the dashboard login
      setApplication(placed);
      window.location.assign(POST_PAYMENT_REDIRECT_URL);
      return;
    } catch (error) {
      if (error instanceof PaymentCancelledError) {
        setOrderError(getText(COPY.errors.paymentCancelled));
      } else if (error instanceof PaymentFailedError) {
        setOrderError(`${getText(COPY.errors.paymentFailed)} ${error.message}`.trim());
      } else if (paidPaymentId && !(error instanceof ApiError && error.status === 400)) {
        // Money was taken but we could not confirm the order (e.g. network dropped)
        setOrderError(`${getText(COPY.errors.paymentUnconfirmed)} (${paidPaymentId})`);
      } else {
        // 400 = a problem the person can fix (e.g. coupon no longer valid) — show the server's message
        setOrderError(
          error instanceof ApiError && (error.status === 400 || error.status === 502)
            ? error.message
            : getText(COPY.errors.orderGeneric),
        );
      }
    } finally {
      setIsPlacing(false);
    }
  };

  const stepLabels = [
    getText(COPY.steps.driver),
    getText(COPY.steps.review),
    getText(COPY.steps.checkout),
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-5 sm:px-6 sm:pt-8 lg:pb-20">
      <Link
        to="/wahano-safar-suraksha"
        hash="wahano-safar-suraksha-plans"
        className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 transition hover:text-emerald-800"
      >
        <ArrowLeft className="h-4 w-4" />
        {getText(COPY.back)}
      </Link>

      <h1 className="mt-4 text-[2rem] font-black leading-[1.1] tracking-[-0.04em] text-slate-950 sm:text-4xl">
        {getText(COPY.title)}
      </h1>
      <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">{getText(COPY.subtitle)}</p>

      <div className="mt-6 rounded-[24px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/40 sm:p-7">
        {application ? (
          <OrderSuccess application={application} />
        ) : (
          <>
            <StepIndicator current={step} labels={stepLabels} />

            <div className="mt-7 border-t border-slate-100 pt-6">
              {step === 1 && (
                <StepDriver
                  driver={driver}
                  errors={errors}
                  onChange={handleDriverChange}
                  onNext={handleDriverNext}
                />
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
                  onPlaceOrder={() => void handlePlaceOrder()}
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}