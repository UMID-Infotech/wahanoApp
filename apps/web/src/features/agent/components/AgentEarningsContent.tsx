import { CircleAlert, CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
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
import { useAuth } from "@/shared/context/AuthContext";
import {
  formatRupees,
  getMyEarnings,
  requestWithdrawal,
  type AgentEarnings,
  type AgentSale,
} from "@/features/agent/api/agentPanelService";
import { ROLES } from "@/shared/types/auth";

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatMonth = (month: string): string => {
  const [year, monthNumber] = month.split("-").map(Number);

  return new Date(year ?? 1970, (monthNumber ?? 1) - 1, 1).toLocaleDateString(
    "en-IN",
    {
      month: "short",
      year: "numeric",
    },
  );
};

function WithdrawCell({
  sale,
  isBusy,
  onRequest,
}: {
  sale: AgentSale;
  isBusy: boolean;
  onRequest: (sale: AgentSale) => void;
}) {
  const status = sale.withdrawal?.status;

  if (sale.commission == null)
    return <Badge variant="secondary">Unresolved</Badge>;
  if (status === "approved")
    return <Badge variant="secondary">Approved · Awaiting payment</Badge>;
  if (status === "pending") return <Badge variant="secondary">Requested</Badge>;
  if (status === "paid") return <Badge>Paid</Badge>;
  if (sale.withdrawable === false && !status && sale.commission > 0)
    return <span>Earned · withdrawal unavailable</span>;
  if (sale.commission <= 0) return <span>—</span>;

  return (
    <div className="flex items-center justify-end gap-2">
      {status === "rejected" && (
        <span className="max-w-52 whitespace-normal break-words text-xs text-destructive">
          Rejected · {sale.withdrawal?.reason || "You can request again"}
        </span>
      )}

      <Button size="sm" disabled={isBusy} onClick={() => onRequest(sale)}>
        {isBusy ? "Requesting..." : "Request Withdraw"}
      </Button>
    </div>
  );
}

export function AgentEarningsContent() {
  const { user } = useAuth();

  const [data, setData] = useState<AgentEarnings | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const load = async (): Promise<void> => {
    try {
      setData(await getMyEarnings());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load your earnings.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleRequest = async (sale: AgentSale): Promise<void> => {
    if (
      sale.withdrawable === false ||
      sale.commission == null ||
      sale.commission <= 0
    )
      return;
    setError("");
    setMessage("");
    setBusyId(sale.applicationId);

    try {
      await requestWithdrawal(sale.applicationId);
      setMessage(`Withdrawal of ${formatRupees(sale.commission)} requested.`);
      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not request the withdrawal.",
      );
    } finally {
      setBusyId("");
    }
  };

  const sales = data?.sales ?? [];
  const summary = data?.summary;
  const balance = { paid: 0, pending: 0, approved: 0, available: 0 };
  for (const sale of data?.sales ?? []) {
    const status = sale.withdrawal?.status;
    if (sale.commission == null || (sale.withdrawable === false && !status))
      continue;
    balance[!status || status === "rejected" ? "available" : status] +=
      Math.round(sale.commission * 100);
  }
  const isOffRole = user?.role === ROLES.OFF_ROLE_AGENT;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Earnings</h1>
        <p className="mt-1 text-muted-foreground">
          Verified paid purchases across services with your code. Each sale
          keeps the rate in effect when paid.
        </p>
      </div>

      {!!summary?.unresolved && (
        <p role="status">
          Unresolved commissions: {summary.unresolved}. Earnings and balances
          include known amounts only.
        </p>
      )}
      {summary && (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
          {Object.entries({
            "Total earned": summary.totalEarned,
            "Available to request": balance.available / 100,
            Requested: balance.pending / 100,
            "Approved, awaiting payment": balance.approved / 100,
            Paid: balance.paid / 100,
            "Total unpaid":
              (balance.available + balance.pending + balance.approved) / 100,
          }).map(([k, v]) => (
            <div key={k} className="rounded-xl border bg-card p-4">
              <p className="text-sm text-muted-foreground">{k}</p>
              <strong className="text-lg">{formatRupees(v)}</strong>
            </div>
          ))}
        </div>
      )}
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

      <Card>
        <CardHeader>
          <CardTitle>My Sales</CardTitle>

          {!!summary?.unresolved && (
            <p role="status">
              Unresolved commissions: {summary.unresolved}. Earnings and
              balances include known amounts only.
            </p>
          )}
          {summary && (
            <p className="text-sm text-muted-foreground">
              Eligible this month: {summary.thisMonthSales}
              {summary.monthlyTarget ? " / " + summary.monthlyTarget : ""}{" "}
              {summary.thisMonthSales === 1 ? "sale" : "sales"} ·{" "}
              {formatRupees(summary.thisMonthEarned)} earned
            </p>
          )}
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-10 w-full bg-muted" />
              ))}
            </div>
          ) : sales.length === 0 ? (
            !error && (
              <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
                <p className="text-sm text-muted-foreground">
                  No sales yet. Share your referral code with drivers to start
                  earning.
                </p>
              </div>
            )
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Application No.</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Plan</TableHead>
                  {isOffRole && <TableHead>Sale of the month</TableHead>}
                  <TableHead>Commission</TableHead>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead className="text-right">Withdraw</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {sales.map((sale) => (
                  <TableRow key={sale.applicationId}>
                    <TableCell className="text-muted-foreground">
                      {formatDate(sale.soldAt)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {sale.applicationNumber}
                    </TableCell>
                    <TableCell className="font-medium">
                      {sale.driverName}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {sale.planName}
                    </TableCell>
                    {isOffRole && (
                      <TableCell className="text-muted-foreground">
                        {sale.saleNumberInMonth
                          ? "#" + sale.saleNumberInMonth
                          : "Outside target"}{" "}
                        · {formatMonth(sale.month)}
                      </TableCell>
                    )}
                    <TableCell className="font-semibold">
                      {sale.commission == null
                        ? "Not available"
                        : formatRupees(sale.commission)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {sale.withdrawal?.transactionId || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <WithdrawCell
                        sale={sale}
                        isBusy={busyId === sale.applicationId}
                        onRequest={(item) => void handleRequest(item)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
