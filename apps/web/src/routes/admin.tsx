//
// Layout route for everything under /admin/*.
// Only the admin role gets past PrivateRoute.
import { createFileRoute } from "@tanstack/react-router";

import { PrivateRoute } from "@/shared/components/auth/PrivateRoute";
import { AdminLayout } from "@/features/admin/AdminLayout";
import { ROLES } from "@/shared/types/auth";

export const Route = createFileRoute("/admin")({
  component: AdminRoute,
  head: () => ({
    meta: [
      { title: "Admin | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function AdminRoute() {
  return (
    <PrivateRoute allowedRoles={[ROLES.ADMIN]}>
      <AdminLayout />
    </PrivateRoute>
  );
}
