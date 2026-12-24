import { useCallback } from "react";
import { fetchMobileFaqs } from "../api/supportApi";
import { useRemoteData } from "./useRemoteData";

export function useFaqs(slug?: string) {
  const fetcher = useCallback(() => fetchMobileFaqs(slug), [slug]);
  const { data, ...rest } = useRemoteData(fetcher);
  return { faqs: data, ...rest };
}
