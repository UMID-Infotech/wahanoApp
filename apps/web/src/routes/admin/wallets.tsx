import { createFileRoute } from "@tanstack/react-router";
import { Directory } from "@/features/wallet/Wallet";
export const Route = createFileRoute("/admin/wallets")({
  component: Directory,
});
