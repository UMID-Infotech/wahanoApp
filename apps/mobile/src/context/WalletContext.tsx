import { createContext, useContext, type ReactNode } from "react";
import { fetchWallet, type WalletData } from "../api/accountHistoryApi";
import { useAccountResource } from "../hooks/useAccountData";

const WalletContext = createContext<ReturnType<
  typeof useAccountResource<WalletData>
> | null>(null);
export function WalletProvider({ children }: { children: ReactNode }) {
  const wallet = useAccountResource(fetchWallet);
  return (
    <WalletContext.Provider value={wallet}>{children}</WalletContext.Provider>
  );
}
export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) throw new Error("WalletProvider missing");
  return context;
}
