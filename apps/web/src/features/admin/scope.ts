import { createContext, useContext } from "react";
import type { Service } from "@/shared/api/serviceMaster";
export const Scope = createContext({
  shared: false,
  id: "",
  code: "",
  name: "All Services",
  services: [] as Service[],
  choose: (_id: string) => {},
  refresh: () => {},
});
export const useScope = () => useContext(Scope);
export function remember(id: string) {
  try {
    sessionStorage.setItem("wahano.service", id);
  } catch {
    /* Session storage unavailable */
  }
}
