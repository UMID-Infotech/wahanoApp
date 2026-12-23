import { useState, useEffect } from "react";
import { apiRequest } from "@/shared/api/api";
//
// Shown after the order is placed.
import { Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";

import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";
import type { PlacedApplication } from "@/services/third-party/safar-suraksha/api/safarSurakshaApplicationService";

import { COPY } from "./copy";
import { DetailRow } from "./fields";
import { formatRupees } from "./fieldUtils";

export function OrderSuccess({
  application,
}: {
  application: PlacedApplication;
}) {
  const { getText } = useSafarSurakshaText();
  const [status, setStatus] = useState<{ state: string; portal?: string }>({
    state: "pending",
  });
  useEffect(() => {
    const receipt = application.activationReceipt;
    if (!receipt) return;
    let closed = false,
      tries = 0,
      timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      tries++;
      try {
        const result = await apiRequest<{ state: string; portal?: string }>(
          "/api/safar-suraksha/applications/activation-status",
          { method: "POST", body: { receipt } },
        );
        if (closed) return;
        setStatus(result);
        if (result.state !== "pending") return;
      } catch {
        /* The order is already saved. A read error must not restart checkout. */
      }
      if (!closed && tries < 10) timer = setTimeout(check, 4000);
    };
    void check();
    return () => {
      closed = true;
      clearTimeout(timer);
    };
  }, [application.activationReceipt]);

  return (
    <div
      className="flex flex-col items-center py-4 text-center sm:py-8"
      role="status"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-600">
        <CheckCircle2 className="h-7 w-7" />
      </div>

      <h2 className="mt-4 text-xl font-black tracking-[-0.02em] text-ink sm:text-2xl">
        {getText(COPY.success.title)}
      </h2>

      <p className="mt-2 max-w-md text-sm leading-6 text-copy-600">
        {getText(
          status.state === "active"
            ? {
                en: "Your coverage is active.",
                hi: "आपका प्लान सक्रिय है।",
                hinglish: "Aapka plan active hai.",
              }
            : status.state === "scheduled"
              ? {
                  en: "Your coverage is scheduled.",
                  hi: "आपका प्लान निर्धारित तिथि पर शुरू होगा।",
                  hinglish: "Plan scheduled hai.",
                }
              : status.state === "pending"
                ? {
                    en: "Order saved. Activation pending. Please do not pay again.",
                    hi: "ऑर्डर दर्ज है। सक्रिय होने तक दोबारा भुगतान न करें।",
                    hinglish:
                      "Order save ho gaya. Activation pending hai. Dobara payment na karein.",
                  }
                : {
                    en: "Contact support with your order number. Do not pay again.",
                    hi: "ऑर्डर नंबर के साथ सहायता लें। दोबारा भुगतान न करें।",
                    hinglish:
                      "Order number se support lein. Dobara payment na karein.",
                  },
        )}
        {status.state === "active" && status.portal && (
          <a className="block font-bold underline" href={status.portal}>
            Open Lawyered
          </a>
        )}
      </p>

      <dl className="mt-6 w-full max-w-md divide-y divide-copy-100 rounded-2xl border border-copy-200 px-4 text-left">
        <DetailRow
          label={getText(COPY.success.number)}
          value={application.applicationNumber}
        />
        <DetailRow
          label={getText(COPY.success.plan)}
          value={application.planName}
        />
        {application.discountAmount > 0 && (
          <>
            <DetailRow
              label={getText(COPY.checkoutStep.subtotal)}
              value={formatRupees(application.subtotalAmount)}
            />
            <DetailRow
              label={`${getText(COPY.checkoutStep.discount)}${application.couponCode ? ` (${application.couponCode})` : ""}`}
              value={`−${formatRupees(application.discountAmount)}`}
            />
          </>
        )}
        {!!application.walletDiscountPaise && (
          <DetailRow
            label={getText({ en: "Wallet", hi: "वॉलेट", hinglish: "Wallet" })}
            value={"−" + formatRupees(application.walletDiscountPaise / 100)}
          />
        )}
        <DetailRow
          label={getText(COPY.success.total)}
          value={formatRupees(application.totalAmount)}
        />
        {application.paymentId && (
          <DetailRow
            label={getText(COPY.success.paymentId)}
            value={application.paymentId}
          />
        )}
      </dl>

      <Link
        to="/wahano-safar-suraksha"
        hash="wahano-safar-suraksha-plans"
        className="mt-6 inline-flex min-h-12 w-full max-w-md items-center justify-center rounded-xl border border-brand-200 px-5 text-sm font-black text-brand-700 transition hover:bg-brand-50 focus:outline-none focus:ring-4 focus:ring-brand-100"
      >
        {getText(COPY.success.done)}
      </Link>
    </div>
  );
}
