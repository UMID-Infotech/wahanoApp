//
// /admin/faqs — table of all FAQs with an "Add FAQ" button above it and a
// Delete button (with confirmation) and an Edit button (opens /admin/faqs/:id/edit)
// in the Action column.
import { ServiceSelect } from "@/shared/components/ServiceSelect";
import { getServices, type Service } from "@/shared/api/serviceMaster";
import { ServiceManager } from "@/features/admin/components/ServiceManager";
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
} from "@/shared/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { deleteFaq, getAdminFaqs, type Faq } from "@/shared/api/faqService";

export const Route = createFileRoute("/admin/faqs/")({
  component: AdminFaqsPage,
});

function AdminFaqsPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [filter, setFilter] = useState("*");
  const [records, setFaqs] = useState<Faq[]>([]);
  const faqs = records.filter(
    (f) => filter === "*" || (f.serviceId ?? "") === filter,
  );
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // FAQ waiting for the admin's confirmation (null = dialog closed)
  const [faqToDelete, setFaqToDelete] = useState<Faq | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadFaqs = useCallback(async () => {
    try {
      const [items, options] = await Promise.all([
        getAdminFaqs(),
        getServices(true),
      ]);
      setFaqs(items);
      setServices(options);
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
      await deleteFaq(faqToDelete._id);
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
          Manage general and service FAQs in English, Hindi and Hinglish.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <ServiceManager
        services={services}
        onSave={(saved) =>
          setServices((old) =>
            [...old.filter((s) => s._id !== saved._id), saved].sort(
              (a, b) =>
                a.displayOrder - b.displayOrder || a.name.localeCompare(b.name),
            ),
          )
        }
      />
      <ServiceSelect
        all
        services={services}
        value={filter}
        onChange={setFilter}
      />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>
            FAQs{" "}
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
                  <TableHead>Service</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Question (EN / HI / Hinglish)</TableHead>
                  <TableHead>Answer (English)</TableHead>
                  <TableHead className="w-48 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {faqs.map((faq) => (
                  <TableRow key={faq._id}>
                    <TableCell className="text-muted-foreground">
                      {faq.serviceId
                        ? (services.find((s) => s._id === faq.serviceId)
                            ?.name ?? "Unknown")
                        : "General"}
                    </TableCell>
                    <TableCell>
                      {!faq.isActive
                        ? "Inactive"
                        : faq.serviceId &&
                            !services.some(
                              (s) => s._id === faq.serviceId && s.isActive,
                            )
                          ? "Service inactive"
                          : "Active"}
                    </TableCell>
                    <TableCell>{faq.order}</TableCell>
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
