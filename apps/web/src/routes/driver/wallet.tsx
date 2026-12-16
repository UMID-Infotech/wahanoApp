import { createFileRoute } from "@tanstack/react-router";
import { WalletView } from "@/features/wallet/Wallet";
import { DriverLayout } from "@/features/driver/DriverLayout";
export const Route = createFileRoute("/driver/wallet")({
  component: () => (
    <DriverLayout>
      <WalletView />
    </DriverLayout>
  ),
});
