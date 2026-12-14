// wahano-insurance/src/routes/driver.documents.tsx
//
// /driver/documents — "View Doc" tab of the driver panel.
import { createFileRoute } from "@tanstack/react-router";

import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { DriverDocumentsContent } from "@/components/driver/DriverDocumentsContent";
import { DriverLayout } from "@/layouts/DriverLayout";
import { ROLES } from "@/types/auth";

export const Route = createFileRoute("/driver/documents")({
  component: DriverDocuments,
  head: () => ({
    meta: [
      { title: "View Doc | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function DriverDocuments() {
  return (
    <PrivateRoute allowedRoles={[ROLES.DRIVER]}>
      <DriverLayout>
        <DriverDocumentsContent />
      </DriverLayout>
    </PrivateRoute>
  );
}
