//
// Dashboard page body for on-role and off-role agents: the greeting, the agent's own referral
// code (big, with a copy button so it can be shared with clients) and one stat card with the
// total amount earned. The sale-by-sale table is on the Earnings page.
import { Check, CircleAlert, Copy, IndianRupee } from "lucide-react";
import { useEffect, useRef, useState } from "react";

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
import { useAuth } from "@/shared/context/AuthContext";
import {
  formatRupees,
  getMyEarnings,
  getMyReferralCodes,
  type AgentEarningsSummary,
  type AgentReferralCode,
} from "@/features/agent/api/agentPanelService";
import { ROLE_LABELS } from "@/shared/types/auth";

// Copies text to the clipboard. Falls back to the old method where the Clipboard API is not
// available (e.g. a page opened without HTTPS).
async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(area);
      return copied;
    } catch {
      return false;
    }
  }
}

function ReferralCodeRow({ referral }: { referral: AgentReferralCode }) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const handleCopy = async () => {
    const ok = await copyToClipboard(referral.code);

    setCopied(ok);
    setCopyFailed(!ok);

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCopied(false);
      setCopyFailed(false);
    }, 2000);
  };

  return (
    <div className="flex flex-wrap items-center gap-3 sm:gap-4">
      <span
        className="select-all break-all font-mono text-4xl font-extrabold tracking-widest text-primary sm:text-5xl"
        aria-label={`Your referral code is ${referral.code}`}
      >
        {referral.code}
      </span>

      <span>
        ₹{referral.discountAmount} off · {referral.services}
      </span>
      <Button
        disabled={referral.status !== "active"}
        type="button"
        variant="outline"
        size="lg"
        onClick={handleCopy}
        className="gap-2"
        aria-live="polite"
      >
        {copied ? <Check className="text-success-600" /> : <Copy />}
        {copied ? "Copied!" : copyFailed ? "Press Ctrl+C" : "Copy"}
      </Button>

      {referral.status === "inactive" && (
        <Badge variant="secondary">Inactive</Badge>
      )}
    </div>
  );
}

export function AgentDashboardContent() {
  const { user } = useAuth();

  const [summary, setSummary] = useState<AgentEarningsSummary | null>(null);
  const [referralCodes, setReferralCodes] = useState<AgentReferralCode[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingCodes, setIsLoadingCodes] = useState(true);

  useEffect(() => {
    let active = true;

    getMyEarnings()
      .then((result) => active && setSummary(result.summary))
      .catch(
        (err: unknown) =>
          active &&
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load your earnings.",
          ),
      )
      .finally(() => active && setIsLoading(false));

    getMyReferralCodes()
      .then((codes) => active && setReferralCodes(codes))
      .catch(
        (err: unknown) =>
          active &&
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load your referral code.",
          ),
      )
      .finally(() => active && setIsLoadingCodes(false));

    return () => {
      active = false;
    };
  }, []);

  if (!user) return null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Hello <span className="text-primary">{ROLE_LABELS[user.role]}</span>
        </h1>
        <p className="mt-1 text-muted-foreground">{user.name}</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            Your Referral Code
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {isLoadingCodes ? (
            <Skeleton className="h-14 w-64 bg-muted" />
          ) : referralCodes.length > 0 ? (
            <div className="space-y-4">
              {referralCodes.map((referral) => (
                <ReferralCodeRow key={referral.code} referral={referral} />
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">
              No referral code has been assigned to you yet. Please contact the
              admin.
            </p>
          )}

          {referralCodes.length > 0 && (
            <p className="text-sm text-muted-foreground">
              Share this code with your clients. When they enter it at checkout
              while buying a plan, the sale is added to your account
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Amount Earned</CardTitle>
            <IndianRupee className="h-5 w-5 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <Skeleton className="h-9 w-28 bg-muted" />
            ) : (
              <div className="text-3xl font-bold">
                {summary ? formatRupees(summary.totalEarned) : "—"}
                {!!summary?.unresolved && (
                  <p className="text-sm">
                    Known earnings only · {summary.unresolved} unresolved
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
