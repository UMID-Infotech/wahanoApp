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
        {getText(COPY.success.text)}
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
        to="/driver/plans"
        className="mt-6 inline-flex min-h-12 w-full max-w-md items-center justify-center rounded-xl border border-brand-200 px-5 text-sm font-black text-brand-700 transition hover:bg-brand-50 focus:outline-none focus:ring-4 focus:ring-brand-100"
      >
        {getText({ en: "View my plans", hi: "मेरे प्लान देखें", hinglish: "Mere plans dekhein" })}
      </Link>
    </div>
  );
}
