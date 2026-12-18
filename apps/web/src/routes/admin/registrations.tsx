import { createFileRoute } from "@tanstack/react-router";
import { RegistrationRequests } from "@/features/admin/components/RegistrationRequests";
export const Route = createFileRoute("/admin/registrations")({
  component: () => <RegistrationRequests />,
});
