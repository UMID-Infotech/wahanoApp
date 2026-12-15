//
// "Enquiry" page body shared by the admin panel and the on-role / off-role agent panels.
//
// Table of the leads from the Contact form on /wahano-safar-suraksha. Anybody with access can press
// "Follow up", choose the call status (connected, not connected, ...) and write a remark.
// The name and role of whoever saved it are stored automatically and shown as "Called by".
//
//   showHistory = true  (admin)  -> extra "History" button with every call attempt
//   showHistory = false (agents) -> only the latest attempt + remark is visible
//   showCalledByFilter (admin)   -> extra "Called by" filter (admin / on-role / off-role agent)
//
// Every row also has a "Call" button (opens the phone dialer) and a "WhatsApp" button
// (opens a WhatsApp chat with the lead in a new tab).
import { CircleAlert, MessageCircle, Phone, PhoneCall } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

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
  SheetFooter,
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
  ENQUIRY_STATUS_LABELS,
  FOLLOW_UP_STATUS_OPTIONS,
  REMARK_MAX,
  type Enquiry,
  type EnquiryFollowUp,
  type EnquiryStatus,
  type FollowUpInput,
  type FollowUpStatus,
} from "@/shared/api/enquiryService";
import { ROLE_LABELS, ROLES, type Role } from "@/shared/types/auth";

interface EnquiriesContentProps {
  title?: string;
  description: string;
  loadEnquiries: () => Promise<Enquiry[]>;
  saveFollowUp: (id: string, input: FollowUpInput) => Promise<Enquiry>;
  // Admin only: show the full call history of every lead
  showHistory: boolean;
  // Admin only: show the "Called by" filter (admin / on-role agent / off-role agent)
  showCalledByFilter?: boolean;
}

// Values of the "Called by" filter. "all" = no filtering.
type CalledByFilter =
  | "all"
  | typeof ROLES.ADMIN
  | typeof ROLES.ON_ROLE_AGENT
  | typeof ROLES.OFF_ROLE_AGENT;

const CALLED_BY_FILTER_OPTIONS: Array<{
  value: CalledByFilter;
  label: string;
}> = [
  { value: "all", label: "All (called by)" },
  { value: ROLES.ADMIN, label: "Admin" },
  { value: ROLES.ON_ROLE_AGENT, label: "On-role agent" },
  { value: ROLES.OFF_ROLE_AGENT, label: "Off-role agent" },
];

const STATUS_BADGE_CLASS: Record<EnquiryStatus, string> = {
  new: "border-info-300 bg-info-50 text-info-800",
  connected: "border-success-300 bg-success-50 text-success-800",
  not_connected: "border-warning-300 bg-warning-50 text-warning-800",
  busy: "border-warning-300 bg-warning-50 text-warning-800",
  switched_off: "border-warning-300 bg-warning-50 text-warning-800",
  call_back_later: "border-review-300 bg-review-50 text-review-800",
  wrong_number: "border-danger-300 bg-danger-50 text-danger-800",
  not_interested: "border-danger-300 bg-danger-50 text-danger-800",
};

// Same look as the Input component, for a native <select>
const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

// The form only accepts 10-digit Indian mobile numbers; keep digits only to be safe.
const getDialNumber = (phone: string): string => {
  const digits = phone.replace(/\D/g, "");

  return digits.length > 10 ? digits.slice(-10) : digits;
};

// Opens a link through a real anchor click. `newTab` keeps the admin panel open
// while WhatsApp loads in its own tab (wa.me opens the WhatsApp app on phones).
const openLink = (url: string, newTab: boolean): void => {
  const anchor = document.createElement("a");

  anchor.href = url;

  if (newTab) {
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
  }

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
};

// Phone dialer (mobile) or the default calling app (desktop)
const callLead = (phone: string): void =>
  openLink(`tel:+91${getDialNumber(phone)}`, false);

// WhatsApp chat with the lead: https://wa.me/91XXXXXXXXXX?text=...
const whatsappLead = (enquiry: Enquiry): void => {
  const message = `Hello ${enquiry.name}, this is Vahano. You recently sent us an enquiry on our website. How can we help you?`;

  openLink(
    `https://wa.me/91${getDialNumber(enquiry.phone)}?text=${encodeURIComponent(message)}`,
    true,
  );
};

function StatusBadge({ status }: { status: EnquiryStatus }) {
  return (
    <Badge variant="outline" className={STATUS_BADGE_CLASS[status]}>
      {ENQUIRY_STATUS_LABELS[status]}
    </Badge>
  );
}

// "Rahul Sharma" + "On-role agent"
function CalledBy({ followUp }: { followUp: EnquiryFollowUp }) {
  return (
    <div className="leading-tight">
      <span className="font-medium">{followUp.calledByName}</span>
      <span className="block text-xs text-muted-foreground">
        {ROLE_LABELS[followUp.calledByRole]}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Follow-up form (opens in a side panel)
// ---------------------------------------------------------------------------

function FollowUpSheet({
  enquiry,
  onClose,
  onSave,
}: {
  enquiry: Enquiry | null;
  onClose: () => void;
  onSave: (id: string, input: FollowUpInput) => Promise<void>;
}) {
  return (
    <Sheet open={enquiry !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        {/* Keyed by enquiry so the form starts empty for every lead */}
        {enquiry && (
          <FollowUpForm
            key={enquiry._id}
            enquiry={enquiry}
            onClose={onClose}
            onSave={onSave}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function FollowUpForm({
  enquiry,
  onClose,
  onSave,
}: {
  enquiry: Enquiry;
  onClose: () => void;
  onSave: (id: string, input: FollowUpInput) => Promise<void>;
}) {
  const [status, setStatus] = useState<FollowUpStatus>("connected");
  const [remark, setRemark] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving) return;

    const trimmedRemark = remark.trim();

    if (status === "connected" && !trimmedRemark) {
      setError("Please write a remark about the conversation.");
      return;
    }

    setError("");
    setIsSaving(true);

    try {
      await onSave(enquiry._id, { status, remark: trimmedRemark });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save the follow-up.",
      );
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Follow up</SheetTitle>
        <SheetDescription>
          {enquiry.name} · +91 {enquiry.phone}
        </SheetDescription>
      </SheetHeader>

      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-6">
        {error && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <Label htmlFor="follow-up-status">Call status</Label>
          <select
            id="follow-up-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as FollowUpStatus)}
            disabled={isSaving}
            className={selectClass}
          >
            {FOLLOW_UP_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="follow-up-remark">
            Remark{" "}
            <span className="font-normal text-muted-foreground">
              {status === "connected" ? "(required)" : "(optional)"}
            </span>
          </Label>
          <Textarea
            id="follow-up-remark"
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder={
              status === "connected"
                ? "What was the conversation about?"
                : "Anything worth noting about this call attempt"
            }
            rows={6}
            maxLength={REMARK_MAX}
            disabled={isSaving}
          />
          <p className="text-right text-xs text-muted-foreground">
            {remark.length}/{REMARK_MAX}
          </p>
        </div>

        <p className="text-xs text-muted-foreground">
          Your name and role are saved automatically as “Called by”.
        </p>
      </div>

      <SheetFooter className="gap-2 sm:space-x-0">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save follow-up"}
        </Button>
      </SheetFooter>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Full call history (admin only)
// ---------------------------------------------------------------------------

function HistorySheet({
  enquiry,
  onClose,
}: {
  enquiry: Enquiry | null;
  onClose: () => void;
}) {
  const history = enquiry?.followUps ?? [];

  return (
    <Sheet open={enquiry !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Call history</SheetTitle>
          <SheetDescription>
            {enquiry ? `${enquiry.name} · +91 ${enquiry.phone}` : ""}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6">
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nobody has called this lead yet.
            </p>
          ) : (
            history.map((item) => (
              <div key={item._id} className="space-y-2 rounded-lg border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge status={item.status} />
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(item.createdAt)}
                  </span>
                </div>

                <p className="text-sm">
                  <span className="text-muted-foreground">Called by </span>
                  <span className="font-medium">{item.calledByName}</span>
                  <span className="text-muted-foreground">
                    {" "}
                    ({ROLE_LABELS[item.calledByRole]})
                  </span>
                </p>

                {item.remark ? (
                  <p className="whitespace-pre-wrap text-sm">{item.remark}</p>
                ) : (
                  <p className="text-sm text-muted-foreground">No remark.</p>
                )}
              </div>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function EnquiriesContent({
  title = "Enquiry",
  description,
  loadEnquiries,
  saveFollowUp,
  showHistory,
  showCalledByFilter = false,
}: EnquiriesContentProps) {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>(
    "all",
  );
  const [calledByFilter, setCalledByFilter] = useState<CalledByFilter>("all");

  const [followUpTarget, setFollowUpTarget] = useState<Enquiry | null>(null);
  const [historyTargetId, setHistoryTargetId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setEnquiries(await loadEnquiries());
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load enquiries.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [loadEnquiries]);

  useEffect(() => {
    void load();
  }, [load]);

  const visibleEnquiries = useMemo(
    () =>
      enquiries.filter((enquiry) => {
        if (statusFilter !== "all" && enquiry.status !== statusFilter)
          return false;

        // "Called by" = whoever made the latest call (the same person shown in the column)
        if (
          showCalledByFilter &&
          calledByFilter !== "all" &&
          (enquiry.lastFollowUp?.calledByRole as Role | undefined) !==
            calledByFilter
        ) {
          return false;
        }

        return true;
      }),
    [enquiries, statusFilter, calledByFilter, showCalledByFilter],
  );

  const isFiltered =
    statusFilter !== "all" || (showCalledByFilter && calledByFilter !== "all");

  // Looked up from the list so the history panel always shows the freshest data
  const historyTarget =
    enquiries.find((enquiry) => enquiry._id === historyTargetId) ?? null;

  const handleSave = async (id: string, input: FollowUpInput) => {
    const updated = await saveFollowUp(id, input);

    setEnquiries((current) =>
      current.map((item) => (item._id === updated._id ? updated : item)),
    );
    setFollowUpTarget(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-muted-foreground">{description}</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="space-y-0">
          <div className="flex flex-row flex-wrap items-center justify-between gap-3">
            <CardTitle>
              All enquiries{" "}
              {!isLoading && (
                <span className="font-normal text-muted-foreground">
                  (
                  {isFiltered
                    ? `${visibleEnquiries.length} of ${enquiries.length}`
                    : enquiries.length}
                  )
                </span>
              )}
            </CardTitle>

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              {showCalledByFilter && (
                <div className="w-full sm:w-48">
                  <label htmlFor="enquiry-called-by-filter" className="sr-only">
                    Filter by called by
                  </label>
                  <select
                    id="enquiry-called-by-filter"
                    value={calledByFilter}
                    onChange={(e) =>
                      setCalledByFilter(e.target.value as CalledByFilter)
                    }
                    className={selectClass}
                  >
                    {CALLED_BY_FILTER_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="w-full sm:w-52">
                <label htmlFor="enquiry-status-filter" className="sr-only">
                  Filter by status
                </label>
                <select
                  id="enquiry-status-filter"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "all" | EnquiryStatus)
                  }
                  className={selectClass}
                >
                  <option value="all">All statuses</option>
                  {(Object.keys(ENQUIRY_STATUS_LABELS) as EnquiryStatus[]).map(
                    (value) => (
                      <option key={value} value={value}>
                        {ENQUIRY_STATUS_LABELS[value]}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>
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
                  ? "No enquiries yet. They appear here when a visitor fills the Contact form on the Wahano Safar Suraksha page."
                  : "No enquiries match the selected filters."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Received</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Mobile number</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Called by</TableHead>
                  <TableHead>Last remark</TableHead>
                  <TableHead>Last updated</TableHead>
                  <TableHead className="min-w-72 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {visibleEnquiries.map((enquiry, index) => (
                  <TableRow key={enquiry._id}>
                    <TableCell className="text-muted-foreground">
                      {index + 1}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDateTime(enquiry.createdAt)}
                    </TableCell>

                    <TableCell className="min-w-36 font-medium">
                      {enquiry.name}
                    </TableCell>

                    <TableCell className="whitespace-nowrap">
                      <a
                        href={`tel:+91${enquiry.phone}`}
                        className="text-sm underline-offset-4 hover:underline"
                      >
                        +91 {enquiry.phone}
                      </a>
                    </TableCell>

                    <TableCell>
                      <StatusBadge status={enquiry.status} />
                    </TableCell>

                    <TableCell className="whitespace-nowrap">
                      {enquiry.lastFollowUp ? (
                        <CalledBy followUp={enquiry.lastFollowUp} />
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>

                    <TableCell className="min-w-56 max-w-xs text-muted-foreground">
                      {enquiry.lastFollowUp?.remark ? (
                        <span
                          className="line-clamp-2"
                          title={enquiry.lastFollowUp.remark}
                        >
                          {enquiry.lastFollowUp.remark}
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {enquiry.lastFollowUp
                        ? formatDateTime(enquiry.lastFollowUp.createdAt)
                        : "—"}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          size="sm"
                          onClick={() => setFollowUpTarget(enquiry)}
                        >
                          <PhoneCall />
                          Follow up
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => callLead(enquiry.phone)}
                          aria-label={`Call ${enquiry.name}`}
                          title={`Call +91 ${enquiry.phone}`}
                        >
                          <Phone />
                          Call
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          className="border-success-300 text-success-700 hover:bg-success-50 hover:text-success-800"
                          onClick={() => whatsappLead(enquiry)}
                          aria-label={`WhatsApp ${enquiry.name}`}
                          title={`WhatsApp +91 ${enquiry.phone}`}
                        >
                          <MessageCircle />
                          WhatsApp
                        </Button>

                        {/* {showHistory && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setHistoryTargetId(enquiry._id)}
                          >
                            <History />
                            History
                          </Button>
                        )} */}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <FollowUpSheet
        enquiry={followUpTarget}
        onClose={() => setFollowUpTarget(null)}
        onSave={handleSave}
      />

      {showHistory && (
        <HistorySheet
          enquiry={historyTarget}
          onClose={() => setHistoryTargetId(null)}
        />
      )}
    </div>
  );
}
