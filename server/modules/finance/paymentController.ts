// The caller supplies records loaded by existing authenticated handlers, never req.body.
// A payment request settles the bill, even when the bill references a Safar service.
export const registry = {
  SAFAR_SURAKSHA: {
    kind: "third_party",
    workflow: "lawyered",
    label: "Lawyered · Safar Suraksha",
  },
  REVIEW_RATING: {
    kind: "wahano",
    workflow: "subscription",
    label: "Review & Rating subscription",
  },
} as const;
// Only deployed adapters may be offered to the service editor.
export const integrationOptions = [
  ...Object.entries(registry).map(([code, entry]) => ({ ...entry, code })),
  {
    kind: "wahano",
    workflow: "manual_badge",
    label: "Verified Driver · Manual review",
    code: null,
  },
];
type Service = {
  code: string;
  serviceType?: string | null;
  badgeRequests?: boolean | null;
  activationWorkflow?: string | null;
};
// This registry identifies deployed payment adapters, not catalogue defaults.
export function registeredAdapter(code: string) {
  return Object.hasOwn(registry, code)
    ? registry[code as keyof typeof registry]
    : undefined;
}
export function configuredServiceType(s: Service) {
  return (
    s.serviceType ??
    registeredAdapter(s.code)?.kind ??
    (s.badgeRequests ? "wahano" : undefined)
  );
}
export function integration(
  s: Service,
): "lawyered" | "subscription" | "manual_badge" | null {
  const entry = registeredAdapter(s.code);
  if (s.activationWorkflow !== undefined) {
    if (s.activationWorkflow === null) return null;
    if (s.activationWorkflow === "manual_badge")
      return s.badgeRequests && s.serviceType === "wahano"
        ? "manual_badge"
        : null;
    return entry &&
      s.activationWorkflow === entry.workflow &&
      s.serviceType === entry.kind
      ? entry.workflow
      : null;
  }
  // Compatibility for records not yet migrated; never constructs service entries.
  if (entry) {
    return !s.serviceType || s.serviceType === entry.kind
      ? entry.workflow
      : null;
  }
  return s.badgeRequests && s.serviceType === "wahano" ? "manual_badge" : null;
}

export function validBinding(service: Service, choice: unknown) {
  const resolved = integration(service);
  if (service.badgeRequests && resolved !== "manual_badge") return false;
  return choice === undefined || choice === resolved;
}
type Source =
  | { request: unknown; subscription?: unknown; application?: unknown }
  | { request?: unknown; subscription: unknown; application?: unknown }
  | { request?: unknown; subscription?: unknown; application: unknown };
export function paymentRoute(s: Partial<Source>) {
  if ([s.application, s.subscription, s.request].filter(Boolean).length !== 1)
    throw new Error("Ambiguous payment source");
  if (s.request) return "request";
  return s.application ? "lawyered" : "subscription";
}
type Route = ReturnType<typeof paymentRoute>;
type Input = {
  amountInPaise: number;
  receipt: string;
  notes?: Record<string, string>;
};
type Order = { id: string; amount: number; currency: string };
export async function openOrder<T extends Order>(
  source: Source,
  input: Input,
  create: (input: Input) => Promise<T>,
) {
  const workflow = paymentRoute(source);
  if (!Number.isSafeInteger(input.amountInPaise) || input.amountInPaise <= 0)
    throw new Error("Invalid order amount");
  const order = await create({ ...input, notes: { ...input.notes, workflow } });
  if (
    !order.id ||
    order.currency !== "INR" ||
    order.amount !== input.amountInPaise
  )
    throw new Error("Gateway order mismatch");
  return order;
}
// Keep verification, leases and idempotent ledger writes in each existing adapter.
export function dispatch<T>(
  source: Partial<Source>,
  handlers: Partial<Record<Route, () => T>>,
): T {
  const run = handlers[paymentRoute(source)];
  if (!run) throw new Error("Payment does not belong to this workflow");
  return run();
}

// Called before capture and again on the final gateway record, after signature checks.
export function matchesPayment(
  payment: {
    id: string;
    order_id: string | null;
    amount: number;
    currency: string;
  },
  paymentId: string,
  orderId: string,
  expectedPaise: number,
) {
  return (
    !!paymentId &&
    !!orderId &&
    Number.isSafeInteger(expectedPaise) &&
    expectedPaise > 0 &&
    payment.id === paymentId &&
    payment.order_id === orderId &&
    payment.currency === "INR" &&
    payment.amount === expectedPaise
  );
}
