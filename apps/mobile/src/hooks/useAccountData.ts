import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useSession } from "./useSession";

// Retain data only for the same authenticated account. A late response
// after navigation/logout cannot populate another account's UI.
export function useAccountResource<T>(load: () => Promise<T>) {
  const { user, status } = useSession();
  const id = status === "authenticated" ? user?.id : undefined;
  const current = useRef(id);
  current.current = id;
  const sequence = useRef(0);
  const [state, setState] = useState<{
    id: string;
    data?: T;
    error?: string;
    loading: boolean;
  }>();
  const refresh = useCallback(async () => {
    if (!id) return;
    const request = ++sequence.current;
    setState((previous) => ({
      id,
      data: previous?.id === id ? previous.data : undefined,
      loading: true,
    }));
    try {
      const data = await load();
      if (request === sequence.current && current.current === id)
        setState({ id, data, loading: false });
    } catch (e) {
      if (request === sequence.current && current.current === id)
        setState({
          id,
          error: e instanceof Error ? e.message : "Unable to load data.",
          loading: false,
        });
    }
  }, [id, load]);
  return {
    data: id && state?.id === id ? state.data : undefined,
    error: id && state?.id === id ? state.error : undefined,
    loading: !!id && (state?.id !== id || state.loading),
    refresh,
    status,
  };
}

export function useAccountData<T>(load: () => Promise<T>) {
  const state = useAccountResource(load);
  useFocusEffect(
    useCallback(() => {
      void state.refresh();
    }, [state.refresh]),
  );
  return state;
}
