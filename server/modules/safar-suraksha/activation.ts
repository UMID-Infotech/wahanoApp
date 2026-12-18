type Evidence = {
  lawyered?: { status: string; hasSubscription?: boolean | undefined } | undefined;
  activatedAt?: Date | undefined;
  expiresAt?: Date | undefined;
};

// Only matched provider responses populate subscription evidence in lawyeredService.
export function activationStatus(order: Evidence, now: Date) {
  const sync = order.lawyered;
  if (!sync) return "unknown";
  if (sync.status === "failed" || sync.status === "skipped") return "delayed";
  if (sync.status !== "synced") return "pending";
  if (order.expiresAt && order.expiresAt <= now) return "expired";
  if (sync.hasSubscription === false) return "delayed";
  if (order.activatedAt && order.activatedAt > now) return "scheduled";
  return sync.hasSubscription === true || order.activatedAt ? "confirmed" : "unknown";
}
