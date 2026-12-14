// wahano-insurance/src/routes/admin.faqs.$id.edit.tsx
//
// /admin/faqs/:id/edit — same form as "Add FAQ", pre-filled with the values of the FAQ that
// was clicked in the table. `:id` is the FAQ's MongoDB _id.
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { FaqForm } from "@/components/admin/FaqForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getAdminInsuranceFaqById,
  updateInsuranceFaq,
  type InsuranceFaq,
} from "@/services/insuranceFaqService";

export const Route = createFileRoute("/admin/faqs/$id/edit")({
  component: EditFaqPage,
});

function EditFaqPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();

  const [faq, setFaq] = useState<InsuranceFaq | null>(null);
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setLoadError("");

    getAdminInsuranceFaqById(id)
      .then((data) => {
        if (!cancelled) setFaq(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load the FAQ.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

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
          <h1 className="text-3xl font-bold tracking-tight">Edit FAQ</h1>
          <p className="mt-1 text-muted-foreground">
            Update the question or answer. Changes appear on the website right
            after saving.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>FAQ details</CardTitle>
          <CardDescription>
            Change the question and its answer in English, Hindi and Hinglish.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-10 w-full bg-muted" />
              ))}
            </div>
          ) : loadError || !faq ? (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertDescription>
                {loadError || "FAQ not found."}
              </AlertDescription>
            </Alert>
          ) : (
            <FaqForm
              key={faq._id}
              mode="edit"
              initialFaq={faq}
              onSubmit={async (payload) => {
                await updateInsuranceFaq(faq._id, payload);
                await navigate({ to: "/admin/faqs" });
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
