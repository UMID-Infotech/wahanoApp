import { useScope } from "@/features/admin/scope";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

type Sale = {
  partner: string;
  service: string;
  number: string;
  plan: string;
  driver: string;
  date: string;
  amount: number;
  commission: number | null;
  eligible: boolean;
  ordinal: number;
  version?: number;
  status: string;
  requestedAt?: string;
  processedAt?: string;
  approvedAt?: string;
  reason?: string;
  reference?: string;
  previous?: { requestedAt: string; reason: string }[];
};
type Data = {
  rows: Sale[];
  services: { name: string; code: string }[];
  rates: null | {
    target: number;
  };
  month: string;
};
export const day = (v: string) =>
  new Date(Date.parse(v) + 19800000).toISOString().slice(0, 10);
export function totals(rows: Sale[]) {
  const sum = (key: "amount" | "commission", status?: string) =>
    rows.reduce(
      (acc, s) =>
        acc +
        (s[key] != null && (!status || s.status === status)
          ? Math.round(s[key] * 100)
          : 0),
      0,
    ) / 100;
  const earned = sum("commission"),
    paid = sum("commission", "paid"),
    unpaid = Math.round((earned - paid) * 100) / 100,
    approved = sum("commission", "approved"),
    pending = sum("commission", "pending");
  return {
    count: rows.length,
    unresolved: rows.filter((r) => r.commission == null).length,
    revenue: sum("amount"),
    earned,
    paid,
    unpaid,
    approved,
    pending,
    available:
      Math.round(
        (unpaid - pending - approved - sum("commission", "earned")) * 100,
      ) / 100,
  };
}
export function useSales(partner?: string) {
  const [from, start] = useState(""),
    [to, end] = useState("");
  const scope = useScope();
  const service = scope.code;
  const { data, error, isPending } = useQuery({
    queryKey: ["partner-report", partner],
    queryFn: () =>
      apiRequest<Data>(
        "/api/admin/partner-report" + (partner ? "?partner=" + partner : ""),
      ),
    refetchOnMount: "always",
  });
  const rows = (data?.rows ?? []).filter(
    (s) =>
      (!service || s.service === service) &&
      (!from || day(s.date) >= from) &&
      (!to || day(s.date) <= to),
  );
  const grouped = new Map<string, Sale[]>();
  for (const r of rows) {
    const list = grouped.get(r.partner) ?? [];
    list.push(r);
    grouped.set(r.partner, list);
  }
  const controls = (
    <div className="flex flex-wrap items-end gap-3 text-sm">
      <label className="grid min-w-0 gap-1">
        From (IST)
        <Input
          type="date"
          max={to}
          value={from}
          onChange={(e) => start(e.target.value)}
        />
      </label>
      <label className="grid min-w-0 gap-1">
        To (IST)
        <Input
          type="date"
          min={from}
          value={to}
          onChange={(e) => end(e.target.value)}
        />
      </label>
      <Button
        variant="outline"
        onClick={() => {
          start("");
          end("");
        }}
      >
        Reset
      </Button>
      {from && to && from > to && (
        <span role="alert">End date must follow start.</span>
      )}
      {error && <span role="alert">{error.message}</span>}
    </div>
  );
  return {
    rows,
    data,
    grouped,
    controls,
    isPending,
    error,
    service,
    key: from + to + service,
  };
}
