import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ReviewPrices } from "@/features/admin/components/ReviewPrices";
function Plans() {
  const navigate = useNavigate();
  return <ReviewPrices back={() => void navigate({ to: "/admin/services" })} />;
}
export const Route = createFileRoute("/admin/review-plans")({
  component: Plans,
});
