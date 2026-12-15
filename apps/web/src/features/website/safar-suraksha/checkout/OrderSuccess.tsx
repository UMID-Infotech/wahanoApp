//
// Shown after the order is placed.
import { Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";

import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";
import type { PlacedApplication } from "@/shared/api/safarSurakshaApplicationService";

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
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 className="h-7 w-7" />
      </div>

      <h2 className="mt-4 text-xl font-black tracking-[-0.02em] text-slate-950 sm:text-2xl">
        {getText(COPY.success.title)}
      </h2>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
        {getText(COPY.success.text)}
      </p>

      <dl className="mt-6 w-full max-w-md divide-y divide-slate-100 rounded-2xl border border-slate-200 px-4 text-left">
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
        className="mt-6 inline-flex min-h-12 w-full max-w-md items-center justify-center rounded-xl border border-emerald-200 px-5 text-sm font-black text-emerald-700 transition hover:bg-emerald-50 focus:outline-none focus:ring-4 focus:ring-emerald-100"
      >
        {getText(COPY.success.done)}
      </Link>
    </div>
  );
}
