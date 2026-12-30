import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import {
  applicableTerms,
  fetchGlobalTerms,
  sameTerms,
  type LegalLocale,
  type TermsAcceptance,
  type TermsSnapshot,
} from "../api/legal";
import { useRemoteData } from "./useRemoteData";

export function usePaymentConsent(service?: string) {
  const [locale, setLocale] = useState<LegalLocale>("en");
  const [accepted, setAccepted] = useState<TermsSnapshot>();
  const resource = useRemoteData(fetchGlobalTerms);
  useFocusEffect(
    useCallback(() => {
      void resource.refresh();
    }, [resource.refresh]),
  );
  const current = applicableTerms(resource.data, locale, service);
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
    async requireCurrent(): Promise<TermsAcceptance> {
      if (!checked)
        throw Error("Read and accept the applicable Terms & Conditions first.");
      // Check immediately before opening a new payment, not only at page load.
      try {
        const latest = applicableTerms(
          await fetchGlobalTerms(),
          locale,
          service,
        );
        if (!latest || !sameTerms(accepted, latest))
          throw Error(
            "Terms changed or are unavailable. Refresh and accept them again.",
          );
        return {
          accepted: true,
          ...(latest.policy ? { serviceId: latest.policy.serviceId } : {}),
          version: latest.version,
          locale: latest.locale,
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
