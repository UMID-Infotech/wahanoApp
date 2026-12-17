import { createFileRoute } from "@tanstack/react-router";
import { Reviews } from "@/features/admin/components/Reviews";
export const Route = createFileRoute("/admin/reviews")({ component: Reviews });
