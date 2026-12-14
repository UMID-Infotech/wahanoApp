// wahano-insurance/src/routes/admin.faqs.index.tsx
//
// /admin/faqs — table of all FAQs with an "Add FAQ" button above it and a
// Delete button (with confirmation) and an Edit button (opens /admin/faqs/:id/edit)
// in the Action column.
import { Link, createFileRoute } from "@tanstack/react-router";
import { CircleAlert, Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  deleteInsuranceFaq,
  getAdminInsuranceFaqs,
  type InsuranceFaq,
} from "@/services/insuranceFaqService";

export const Route = createFileRoute("/admin/faqs/")({
  component: AdminFaqsPage,
});

function AdminFaqsPage() {
  const [faqs, setFaqs] = useState<InsuranceFaq[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // FAQ waiting for the admin's confirmation (null = dialog closed)
  const [faqToDelete, setFaqToDelete] = useState<InsuranceFaq | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadFaqs = useCallback(async () => {
    try {
      setFaqs(await getAdminInsuranceFaqs());
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load FAQs.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFaqs();
  }, [loadFaqs]);

  const handleConfirmDelete = async () => {
    if (!faqToDelete) return;

    setIsDeleting(true);

    try {
      await deleteInsuranceFaq(faqToDelete._id);
      setFaqs((current) =>
        current.filter((faq) => faq._id !== faqToDelete._id),
      );
      setError("");
      setFaqToDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete FAQ.");
      setFaqToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">FAQs</h1>
        <p className="mt-1 text-muted-foreground">
          Manage the questions shown in the Wahano Safar Suraksha FAQ section of
          the website, in English, Hindi and Hinglish.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>
            All FAQs{" "}
            {!isLoading && (
              <span className="font-normal text-muted-foreground">
                ({faqs.length})
              </span>
            )}
          </CardTitle>

          {/* Add button: goes to the "add FAQ" form page */}
          <Button asChild>
            <Link to="/admin/faqs/new">
              <Plus />
              Add FAQ
            </Link>
          </Button>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((row) => (
                <Skeleton key={row} className="h-10 w-full bg-muted" />
              ))}
            </div>
          ) : faqs.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">
                No FAQs yet. Click “Add FAQ” to create the first one.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Question (EN / HI / Hinglish)</TableHead>
                  <TableHead>Answer (English)</TableHead>
                  <TableHead className="w-48 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {faqs.map((faq, index) => (
                  <TableRow key={faq._id}>
                    <TableCell className="text-muted-foreground">
                      {index + 1}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {faq.id}
                    </TableCell>
                    <TableCell className="min-w-64 max-w-sm">
                      <p className="font-medium">{faq.question.en}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {faq.question.hi}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {faq.question.hinglish}
                      </p>
                    </TableCell>
                    <TableCell className="min-w-72 max-w-md text-muted-foreground">
                      <span className="line-clamp-3" title={faq.answer.en}>
                        {faq.answer.en}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setFaqToDelete(faq)}
                        >
                          <Trash2 />
                          Delete
                        </Button>

                        {/* Edit: opens the pre-filled edit form for this FAQ */}
                        <Button asChild variant="outline" size="sm">
                          <Link
                            to="/admin/faqs/$id/edit"
                            params={{ id: faq._id }}
                          >
                            <Pencil />
                            Edit
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Delete confirmation */}
      <AlertDialog
        open={faqToDelete !== null}
        onOpenChange={(open) => !open && !isDeleting && setFaqToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this FAQ?</AlertDialogTitle>
            <AlertDialogDescription>
              “{faqToDelete?.question.en}” will be permanently removed from the
              website. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            {/* Plain Button (not AlertDialogAction) so the dialog stays open while the request runs */}
            <Button
              variant="destructive"
              className="text-white"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Yes, delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
