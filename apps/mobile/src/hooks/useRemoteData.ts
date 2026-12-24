// apps/mobile/src/hooks/useRemoteData.ts
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { ApiError } from "../api/apiClient";
import { API_BASE_URL } from "../config/environment";
import {
  HOME_ERROR_MESSAGE_NETWORK,
  HOME_ERROR_MESSAGE_SERVER,
} from "../constants/homeConstants";

export type RemoteStatus = "loading" | "success" | "error";

type LoadMode = "initial" | "refresh" | "silent";

const getErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError && error.status < 500) {
    return error.message;
  }
  if (error instanceof ApiError) {
    return HOME_ERROR_MESSAGE_SERVER;
  }
  return HOME_ERROR_MESSAGE_NETWORK;
};

// Development builds only: which server was called and what went wrong.
const describeError = (error: unknown): string =>
  `${API_BASE_URL} - ${error instanceof Error ? error.message : String(error)}`;

interface RemoteDataOptions<T> {
  // Static sample data. When given, nothing is fetched from the backend.
  // Must be a stable value (declared outside the component).
  fixture?: T[];
}

// Loads a public list and keeps loading, error, refresh and "stale" states.
// `fetcher` must be a stable function (declared outside the component).
export function useRemoteData<T>(
  fetcher: () => Promise<T[]>,
  options: RemoteDataOptions<T> = {},
) {
  const { fixture } = options;
  const [status, setStatus] = useState<RemoteStatus>(
    fixture ? "success" : "loading",
  );
  const [data, setData] = useState<T[]>(fixture ?? []);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Only filled in development builds, to help find connection problems.
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  // true when a refresh failed but an older list is still on screen
  const [isStale, setIsStale] = useState<boolean>(false);

  const isMounted = useRef<boolean>(true);
  const isLoadingNow = useRef<boolean>(false);
  const hasData = useRef<boolean>(false);

  const load = useCallback(
    async (mode: LoadMode) => {
      // Fixture mode: show the sample data, never call the backend.
      if (fixture) return;
      // Never run two requests at the same time.
      if (isLoadingNow.current) return;
      isLoadingNow.current = true;

      if (mode === "initial") {
        setStatus("loading");
        setErrorMessage(null);
      }
      if (mode === "refresh") setIsRefreshing(true);

      try {
        const next = await fetcher();
        if (!isMounted.current) return;
        hasData.current = true;
        setData(next);
        setStatus("success");
        setErrorMessage(null);
        setErrorDetail(null);
        setIsStale(false);
      } catch (error) {
        if (!isMounted.current) return;
        if (__DEV__) setErrorDetail(describeError(error));
        if (hasData.current) {
          // Keep showing the last good list.
          setIsStale(true);
        } else {
          setStatus("error");
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        isLoadingNow.current = false;
        if (isMounted.current) setIsRefreshing(false);
      }
    },
    [fetcher, fixture],
  );

  useEffect(() => {
    isMounted.current = true;
    void load("initial");
    return () => {
      isMounted.current = false;
    };
  }, [load]);

  // Fetch again when the app comes back to the foreground,
  // so Admin changes show up without a rebuild.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void load("silent");
    });
    return () => subscription.remove();
  }, [load]);

  const retry = useCallback(() => load("initial"), [load]);
  const refresh = useCallback(() => load("refresh"), [load]);

  return {
    status,
    data,
    errorMessage,
    errorDetail,
    isRefreshing,
    isStale,
    retry,
    refresh,
  };
}