import { createFileRoute } from "@tanstack/react-router";
import { MobileLogin } from "@/shared/components/auth/MobileLogin";
export const Route = createFileRoute("/wahano/driver/login")({
  component: () => <MobileLogin portal="driver" />,
});
