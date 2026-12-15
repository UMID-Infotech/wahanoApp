//
// /admin/agent-requests — all "Become an agent" enquiries submitted from
// /safar-suraksha/become-agent, with a follow-up panel (Connected / Not connected + message).
import { createFileRoute } from "@tanstack/react-router";
import { CircleAlert, ClipboardCheck, Mail, Phone } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Label } from "@/shared/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { Textarea } from "@/shared/components/ui/textarea";
import {
  getAgentRequests,
  updateAgentRequestFollowUp,
  type AgentRequestEnquiry,
  type FollowUpStatus,
} from "@/shared/api/agentRequestService";

export const Route = createFileRoute("/admin/agent-requests")({
  component: AdminAgentRequestsPage,
});

// Keep in sync with AGENT_REQUEST_LIMITS in server/modules/agents/AgentRequestEnquiry.ts
const FOLLOW_UP_MESSAGE_MAX = 1000;

type Filter = "all" | FollowUpStatus;

const STATUS_LABEL: Record<FollowUpStatus, string> = {
  pending: "Pending",
  connected: "Connected",
  not_connected: "Not connected",
};

const STATUS_BADGE_CLASS: Record<FollowUpStatus, string> = {
  pending: "border-warning-300 bg-warning-50 text-warning-800",
  connected: "border-success-300 bg-success-50 text-success-800",
  not_connected: "border-danger-300 bg-danger-50 text-danger-800",
};

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "connected", label: "Connected" },
  { value: "not_connected", label: "Not connected" },
];

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function AdminAgentRequestsPage() {
  const [enquiries, setEnquiries] = useState<AgentRequestEnquiry[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");

  // Enquiry whose follow-up panel is open (null = closed)
  const [selected, setSelected] = useState<AgentRequestEnquiry | null>(null);
  const [status, setStatus] = useState<"connected" | "not_connected" | null>(
    null,
  );
  const [followUpMessage, setFollowUpMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadEnquiries = useCallback(async () => {
    try {
      setEnquiries(await getAgentRequests());
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load enquiries.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEnquiries();
  }, [loadEnquiries]);

  const counts = useMemo(
    () => ({
      all: enquiries.length,
      pending: enquiries.filter((item) => item.followUpStatus === "pending")
        .length,
      connected: enquiries.filter((item) => item.followUpStatus === "connected")
        .length,
      not_connected: enquiries.filter(
        (item) => item.followUpStatus === "not_connected",
      ).length,
    }),
    [enquiries],
  );

  const visibleEnquiries =
    filter === "all"
      ? enquiries
      : enquiries.filter((item) => item.followUpStatus === filter);

  const openFollowUp = (enquiry: AgentRequestEnquiry) => {
    setSelected(enquiry);
    setStatus(
      enquiry.followUpStatus === "pending" ? null : enquiry.followUpStatus,
    );
    setFollowUpMessage(enquiry.followUpMessage);
    setFormError("");
  };

  const closeFollowUp = () => {
    if (isSaving) return;
    setSelected(null);
  };

  const handleSave = async () => {
    if (!selected) return;

    if (!status) {
      setFormError("Please choose Connected or Not connected.");
      return;
    }

    if (status === "connected" && !followUpMessage.trim()) {
      setFormError("Please add a message about the conversation.");
      return;
    }

    setFormError("");
    setIsSaving(true);

    try {
      const updated = await updateAgentRequestFollowUp(selected._id, {
        status,
        message: status === "connected" ? followUpMessage.trim() : "",
      });

      setEnquiries((current) =>
        current.map((item) => (item._id === updated._id ? updated : item)),
      );
      setSelected(null);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save follow-up.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Agent Request Enquiries
        </h1>
        <p className="mt-1 text-muted-foreground">
          People who asked to become an agent from the Wahano Safar Suraksha
          page. Update each one after you contact them.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="space-y-4">
          <CardTitle>All enquiries</CardTitle>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter by follow-up status"
          >
            {FILTERS.map((item) => (
              <Button
                key={item.value}
                type="button"
                size="sm"
                variant={filter === item.value ? "default" : "outline"}
                onClick={() => setFilter(item.value)}
                aria-pressed={filter === item.value}
              >
                {item.label} ({counts[item.value]})
              </Button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((row) => (
                <Skeleton key={row} className="h-12 w-full bg-muted" />
              ))}
            </div>
          ) : visibleEnquiries.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">
                {enquiries.length === 0
                  ? "No agent request enquiries yet."
                  : "No enquiries match this filter."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Received</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Contact number</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Follow-up</TableHead>
                  <TableHead className="w-32 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {visibleEnquiries.map((enquiry, index) => (
                  <TableRow key={enquiry._id}>
                    <TableCell className="text-muted-foreground">
                      {index + 1}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(enquiry.createdAt)}
                    </TableCell>

                    <TableCell className="min-w-36 font-medium">
                      {enquiry.name}
                    </TableCell>

                    <TableCell>
                      <a
                        href={`mailto:${enquiry.email}`}
                        className="text-sm underline-offset-4 hover:underline"
                      >
                        {enquiry.email}
                      </a>
                    </TableCell>

                    <TableCell className="whitespace-nowrap">
                      <a
                        href={`tel:+91${enquiry.phone}`}
                        className="text-sm underline-offset-4 hover:underline"
                      >
                        +91 {enquiry.phone}
                      </a>
                    </TableCell>

                    <TableCell className="min-w-56 max-w-xs text-muted-foreground">
                      <span className="line-clamp-2" title={enquiry.message}>
                        {enquiry.message}
                      </span>
                    </TableCell>

                    <TableCell className="min-w-44">
                      <Badge
                        variant="outline"
                        className={STATUS_BADGE_CLASS[enquiry.followUpStatus]}
                      >
                        {STATUS_LABEL[enquiry.followUpStatus]}
                      </Badge>

                      {enquiry.followUpStatus === "connected" &&
                        enquiry.followUpMessage && (
                          <p
                            className="mt-1.5 line-clamp-2 max-w-xs text-xs text-muted-foreground"
                            title={enquiry.followUpMessage}
                          >
                            {enquiry.followUpMessage}
                          </p>
                        )}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        variant={
                          enquiry.followUpStatus === "pending"
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        onClick={() => openFollowUp(enquiry)}
                      >
                        <ClipboardCheck />
                        {enquiry.followUpStatus === "pending"
                          ? "Follow up"
                          : "Update"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Follow-up panel */}
      <Sheet
        open={selected !== null}
        onOpenChange={(open) => !open && closeFollowUp()}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-md"
        >
          <SheetHeader className="pr-6 text-left">
            <SheetTitle>Follow-up</SheetTitle>
            <SheetDescription>
              Record whether you were able to reach this person.
            </SheetDescription>
          </SheetHeader>

          {selected && (
            <div className="mt-6 space-y-6">
              <div className="space-y-2 rounded-lg border bg-muted/40 p-4 text-sm">
                <p className="text-base font-semibold">{selected.name}</p>

                <p className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="size-4 shrink-0" />
                  <a
                    href={`tel:+91${selected.phone}`}
                    className="hover:underline"
                  >
                    +91 {selected.phone}
                  </a>
                </p>

                <p className="flex items-center gap-2 break-all text-muted-foreground">
                  <Mail className="size-4 shrink-0" />
                  <a
                    href={`mailto:${selected.email}`}
                    className="hover:underline"
                  >
                    {selected.email}
                  </a>
                </p>

                <p className="whitespace-pre-wrap break-words border-t pt-2 text-muted-foreground">
                  {selected.message}
                </p>
              </div>

              <div className="space-y-2">
                <Label>Were you able to connect?</Label>

                <div
                  className="grid grid-cols-2 gap-2"
                  role="radiogroup"
                  aria-label="Follow-up status"
                >
                  <Button
                    type="button"
                    role="radio"
                    aria-checked={status === "connected"}
                    variant={status === "connected" ? "default" : "outline"}
                    onClick={() => setStatus("connected")}
                    disabled={isSaving}
                  >
                    Connected
                  </Button>

                  <Button
                    type="button"
                    role="radio"
                    aria-checked={status === "not_connected"}
                    variant={status === "not_connected" ? "default" : "outline"}
                    onClick={() => setStatus("not_connected")}
                    disabled={isSaving}
                  >
                    Not connected
                  </Button>
                </div>
              </div>

              {status === "connected" && (
                <div className="space-y-2">
                  <Label htmlFor="follow-up-message">Message</Label>
                  <Textarea
                    id="follow-up-message"
                    value={followUpMessage}
                    onChange={(event) => setFollowUpMessage(event.target.value)}
                    placeholder="What was discussed? Any next steps?"
                    rows={5}
                    maxLength={FOLLOW_UP_MESSAGE_MAX}
                    disabled={isSaving}
                  />
                  <p className="text-right text-xs text-muted-foreground">
                    {followUpMessage.length}/{FOLLOW_UP_MESSAGE_MAX}
                  </p>
                </div>
              )}

              {formError && (
                <Alert variant="destructive">
                  <CircleAlert />
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeFollowUp}
                  disabled={isSaving}
                >
                  Cancel
                </Button>

                <Button type="button" onClick={handleSave} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save follow-up"}
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
