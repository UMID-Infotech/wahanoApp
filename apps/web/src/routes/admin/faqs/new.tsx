//
// /admin/faqs/new — form to add a new FAQ. The form itself lives in
// apps/web/src/features/admin/components/FaqForm.tsx (shared with the edit page).
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { FaqForm } from "@/features/admin/components/FaqForm";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { createFaq } from "@/shared/api/faqService";

export const Route = createFileRoute("/admin/faqs/new")({
  component: AddFaqPage,
});

function AddFaqPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-3">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-3 text-muted-foreground"
        >
          <Link to="/admin/faqs">
            <ArrowLeft />
            Back to FAQs
          </Link>
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">Add FAQ</h1>
          <p className="mt-1 text-muted-foreground">
            Select a service or choose General for website FAQs.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>FAQ details</CardTitle>
          <CardDescription>
            Fill in the question and its answer in English, Hindi and Hinglish.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FaqForm
            mode="create"
            onSubmit={async (payload) => {
              await createFaq(payload);
              await navigate({ to: "/admin/faqs" });
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
