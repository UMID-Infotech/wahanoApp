//
// /admin/withdraw-requests — every withdrawal request made by on-role and off-role agents.
// New requests are "Pending". After paying the agent (manually or any other way) the admin
// comes here and changes the status to "Paid".
import { createFileRoute } from "@tanstack/react-router";
import { CircleAlert, CircleCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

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
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  getWithdrawals,
  markWithdrawalPaid,
  TRANSACTION_ID_PATTERN,
  type AdminWithdrawal,
  type WithdrawalAccount,
  type WithdrawalsData,
} from "@/shared/api/withdrawalService";
import { ROLE_LABELS } from "@/shared/types/auth";

export const Route = createFileRoute("/admin/withdraw-requests")({
  component: AdminWithdrawRequestsPage,
});

type Filter = "all" | "pending" | "paid";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
];

const formatRupees = (amount: number): string =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function AccountDetails({ account }: { account: WithdrawalAccount | null }) {
  if (!account)
    return <span className="text-muted-foreground">Not provided</span>;

  if (account.type === "upi") {
    return (
      <div className="space-y-0.5">
        <div className="font-medium">UPI · {account.holderName}</div>
        <div className="font-mono text-xs text-muted-foreground">
          {account.upiId}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-0.5">
      <div className="font-medium">
        {account.holderName} · {account.bankName}
      </div>
      <div className="font-mono text-xs text-muted-foreground">
        A/C {account.accountNumber} · IFSC {account.ifsc}
      </div>
    </div>
  );
}

function AdminWithdrawRequestsPage() {
  const [data, setData] = useState<WithdrawalsData | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");

  const [target, setTarget] = useState<AdminWithdrawal | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [transactionError, setTransactionError] = useState("");

  const openPaidDialog = (item: AdminWithdrawal) => {
    setTransactionId("");
    setTransactionError("");
    setTarget(item);
  };

  const load = async (): Promise<void> => {
    try {
      setData(await getWithdrawals());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load withdraw requests.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleConfirmPaid = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();

    if (!target || isUpdating) return;

    const trimmed = transactionId.trim();

    if (!TRANSACTION_ID_PATTERN.test(trimmed)) {
      setTransactionError(
        "Enter the transaction ID (3 to 100 letters, numbers or . _ - / with no spaces).",
      );
      return;
    }

    setError("");
    setMessage("");
    setIsUpdating(true);

    try {
      await markWithdrawalPaid(target._id, trimmed);
      setMessage(
        `${formatRupees(target.amount)} marked as paid to ${target.agent?.name ?? "the agent"}.`,
      );
      setTarget(null);
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update the status.",
      );
      setTarget(null);
    } finally {
      setIsUpdating(false);
    }
  };

  const withdrawals = (data?.withdrawals ?? []).filter(
    (item) => filter === "all" || item.status === filter,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Withdraw Requests</h1>
        <p className="mt-1 text-muted-foreground">
          Commission withdrawals requested by on-role and off-role agents. After
          you pay an agent, mark the request as paid.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {message && (
        <Alert>
          <CircleCheck />
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-5 sm:grid-cols-3">
        {[
          {
            title: "Pending requests",
            value: String(data?.summary.pendingCount ?? 0),
          },
          {
            title: "Pending amount",
            value: formatRupees(data?.summary.pendingAmount ?? 0),
          },
          {
            title: "Total paid",
            value: formatRupees(data?.summary.paidAmount ?? 0),
          },
        ].map((card) => (
          <Card key={card.title}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-9 w-24 bg-muted" />
              ) : (
                <div className="text-3xl font-bold">{card.value}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <CardTitle>All requests</CardTitle>

          <div className="flex gap-2">
            {FILTERS.map((item) => (
              <Button
                key={item.value}
                size="sm"
                variant={filter === item.value ? "default" : "outline"}
                onClick={() => setFilter(item.value)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-12 w-full bg-muted" />
              ))}
            </div>
          ) : withdrawals.length === 0 ? (
            !error && (
              <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
                <p className="text-sm text-muted-foreground">
                  No withdraw requests found.
                </p>
              </div>
            )
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Requested</TableHead>
                  <TableHead>Agent</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Sale</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Pay to</TableHead>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Update status</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {withdrawals.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDate(item.requestedAt)}
                    </TableCell>

                    <TableCell>
                      <div className="font-medium">
                        {item.agent?.name ?? "Deleted agent"}
                      </div>
                      {item.agent && (
                        <div className="text-xs text-muted-foreground">
                          {item.agent.phone || item.agent.email}
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      {item.agent && (
                        <Badge variant="outline">
                          {ROLE_LABELS[item.agent.role] ?? item.agent.role}
                        </Badge>
                      )}
                    </TableCell>

                    <TableCell>
                      {item.sale ? (
                        <div className="space-y-0.5">
                          <div className="font-mono text-xs">
                            {item.sale.applicationNumber}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {item.sale.driverName} · {item.sale.planName}
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>

                    <TableCell className="font-semibold">
                      {formatRupees(item.amount)}
                    </TableCell>

                    <TableCell className="min-w-56 text-sm">
                      <AccountDetails account={item.account} />
                    </TableCell>

                    <TableCell className="font-mono text-xs">
                      {item.transactionId || (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>

                    <TableCell>
                      {item.status === "paid" ? (
                        <div className="space-y-0.5">
                          <Badge>Paid</Badge>
                          {item.processedAt && (
                            <div className="text-xs text-muted-foreground">
                              {formatDate(item.processedAt)}
                            </div>
                          )}
                        </div>
                      ) : item.status === "rejected" ? (
                        <Badge variant="destructive">Rejected</Badge>
                      ) : (
                        <Badge variant="secondary">Pending</Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      {item.status === "pending" && (
                        <Button size="sm" onClick={() => openPaidDialog(item)}>
                          Mark as Paid
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Pop-up: enter the transaction ID and mark the request as paid */}
      <AlertDialog
        open={target !== null}
        onOpenChange={(open) => !open && !isUpdating && setTarget(null)}
      >
        <AlertDialogContent>
          <form
            onSubmit={(event) => void handleConfirmPaid(event)}
            noValidate
            className="space-y-4"
          >
            <AlertDialogHeader>
              <AlertDialogTitle>Mark as paid</AlertDialogTitle>
              <AlertDialogDescription>
                Enter the transaction ID of the{" "}
                {target ? formatRupees(target.amount) : ""} payment you made to{" "}
                {target?.agent?.name ?? "the agent"}. The status will change
                from Pending to Paid and the agent will see this transaction ID.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="space-y-2">
              <Label htmlFor="transactionId">Transaction ID</Label>
              <Input
                id="transactionId"
                value={transactionId}
                onChange={(event) => {
                  setTransactionId(event.target.value);
                  setTransactionError("");
                }}
                placeholder="e.g. UTR123456789012"
                maxLength={100}
                autoComplete="off"
                autoFocus
                disabled={isUpdating}
                aria-invalid={Boolean(transactionError)}
              />
              {transactionError && (
                <p role="alert" className="text-sm text-destructive">
                  {transactionError}
                </p>
              )}
            </div>

            <AlertDialogFooter>
              <AlertDialogCancel type="button" disabled={isUpdating}>
                Cancel
              </AlertDialogCancel>
              <Button type="submit" disabled={isUpdating}>
                {isUpdating ? "Updating..." : "Submit"}
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
