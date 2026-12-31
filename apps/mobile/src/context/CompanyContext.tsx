import { createContext, useContext, useEffect, useState } from "react";
import { AppState } from "react-native";
import { apiRequest } from "../api/apiClient";
import type { PublicCompany } from "../../../../packages/company/settings";
const Context = createContext<PublicCompany | undefined>(undefined);
export function CompanyProvider({ children }: { children: React.ReactNode }) {
  const [company, setCompany] = useState<PublicCompany>();
  useEffect(() => {
    let active = true,
      busy = false;
    async function refresh() {
      if (busy || AppState.currentState === "background") return;
      busy = true;
      try {
        const { company } = await apiRequest<{ company: PublicCompany | null }>(
          "/api/company-settings",
        );
        if (active) setCompany(company ?? undefined);
      } catch {
        /* keep last known public settings during transient network errors */
      } finally {
        busy = false;
      }
    }
    void refresh();
    const timer = setInterval(() => void refresh(), 30000);
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    return () => {
      active = false;
      clearInterval(timer);
      listener.remove();
    };
  }, []);
  return <Context.Provider value={company}>{children}</Context.Provider>;
}
export const useCompany = () => useContext(Context);
