//
// /driver/documents — "View Doc" tab of the driver panel.
import { createFileRoute } from "@tanstack/react-router";

import { DriverDocumentsContent } from "@/features/driver/components/DriverDocumentsContent";
import { DriverLayout } from "@/features/driver/DriverLayout";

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
    <DriverLayout>
      <DriverDocumentsContent />
    </DriverLayout>
  );
}
