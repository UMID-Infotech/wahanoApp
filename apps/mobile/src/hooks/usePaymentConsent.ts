import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import {
  applicableTerms,
  fetchLegalServices,
  sameTerms,
  type LegalLocale,
  type LegalSelector,
  type TermsSnapshot,
} from "../api/legal";
import { useRemoteData } from "./useRemoteData";

export function usePaymentConsent(selector: LegalSelector) {
  const [locale, setLocale] = useState<LegalLocale>("en");
  const [accepted, setAccepted] = useState<TermsSnapshot>();
  const resource = useRemoteData(fetchLegalServices);
  useFocusEffect(
    useCallback(() => {
      void resource.refresh();
    }, [resource.refresh]),
  );
  const current = applicableTerms(resource.data, selector, locale);
  const available =
    resource.status === "success" &&
    !resource.isStale &&
    !resource.isRefreshing &&
    !!current;
  const checked = available && sameTerms(accepted, current);
  return {
    locale,
    current,
    available,
    checked,
    loading: resource.status === "loading" || resource.isRefreshing,
    error: resource.status === "error" || resource.isStale,
    refresh: resource.refresh,
    selectLocale(next: LegalLocale) {
      setLocale(next);
      setAccepted(undefined);
    },
    toggle() {
      if (available) setAccepted(checked ? undefined : current);
    },
    async requireCurrent() {
      if (!checked)
        throw Error("Read and accept the applicable Terms & Conditions first.");
      // Check immediately before opening a new payment, not only at page load.
      try {
        const latest = applicableTerms(
          await fetchLegalServices(),
          selector,
          locale,
        );
        if (!latest || !sameTerms(accepted, latest))
          throw Error(
            "Terms changed or are unavailable. Refresh and accept them again.",
          );
        const { serviceId, paymentVersion, serviceVersion } = latest;
        return {
          accepted: true,
          locale,
          serviceId,
          paymentVersion,
          serviceVersion,
        };
      } catch (e) {
        setAccepted(undefined);
        void resource.refresh();
        throw e;
      }
    },
  };
}
export type PaymentConsentState = ReturnType<typeof usePaymentConsent>;
