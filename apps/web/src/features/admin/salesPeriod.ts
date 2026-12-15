import { createContext, useContext } from "react";
import type { Period } from "./period";
export const SalesPeriod = createContext<{
  period: Period;
  setPeriod: (next: Period) => void;
} | null>(null);
export function useSalesPeriod() {
  const state = useContext(SalesPeriod);
  if (!state) throw new Error("Sales period requires the admin layout.");
  return state;
}
