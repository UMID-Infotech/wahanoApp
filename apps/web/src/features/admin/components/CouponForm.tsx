import { getServices, type Service } from "@/shared/api/serviceMaster";
import { Link } from "@tanstack/react-router";
import { CircleAlert } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { getAgents, type AdminAgent } from "@/shared/api/agentService";
import {
  type AdminCoupon,
  type CouponStatus,
  type CreateCouponInput,
} from "@/shared/api/couponService";
import { ROLE_LABELS } from "@/shared/types/auth";

// Keep in sync with COUPON_LIMITS / COUPON_CODE_PATTERN in server/modules/coupons/Coupon.ts
const CODE_PATTERN = /^[A-Z0-9_-]{3,30}$/;
const AMOUNT_MAX = 1_000_000;

type Owner = "agent" | "admin" | "franchise";
const OWNER_OPTIONS: Array<{ value: Owner; label: string }> = [
  { value: "admin", label: "Admin" },
  { value: "agent", label: "Agent" },
  { value: "franchise", label: "Wahano Franchise" },
];

const STATUS_OPTIONS: Array<{ value: CouponStatus; label: string }> = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

// Same look as the Input component, for a native <select>
const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

interface CouponFormProps {
  mode: "create" | "edit";
  // Required for mode="edit": the coupon whose values pre-fill the form
  initialCoupon?: AdminCoupon;
  // Called with the cleaned-up values. Throw (or reject) to show the error in the form;
  // when it resolves the parent page is responsible for navigating away.
  onSubmit: (payload: CreateCouponInput) => Promise<void>;
}

export function CouponForm({ mode, initialCoupon, onSubmit }: CouponFormProps) {
  const isEdit = mode === "edit";
  const currentAgentId = initialCoupon?.agent?._id ?? "";

  const [agents, setAgents] = useState<AdminAgent[]>([]);
  const [agentsState, setAgentsState] = useState<"loading" | "error" | "ready">(
    "loading",
  );

  // admin by default when adding; when editing it follows the saved coupon
  const [owner, setOwner] = useState<Owner>(
    initialCoupon?.agent?.role === "off_role_agent"
      ? "franchise"
      : initialCoupon?.partnerId
        ? "agent"
        : "admin",
  );
  const [agentId, setAgentId] = useState(currentAgentId);
  const [code, setCode] = useState(initialCoupon?.code ?? "");
  const [amount, setAmount] = useState(
    initialCoupon ? String(initialCoupon.discountAmount) : "",
  );
  const [status, setStatus] = useState<CouponStatus>(
    initialCoupon?.status ?? "active",
  );

  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Agents come from the database (both on-role and off-role). Only active agents get new
  // coupons; when editing, the coupon's current agent stays in the list even if now inactive.
  useEffect(() => {
    let cancelled = false;

    getAgents()
      .then((list) => {
        if (cancelled) return;

        setAgents(
          list.filter(
            (agent) =>
              agent.status === "active" || agent._id === currentAgentId,
          ),
        );
        setAgentsState("ready");
      })
      .catch(() => {
        if (!cancelled) setAgentsState("error");
      });

    return () => {
      cancelled = true;
    };
  }, [currentAgentId]);

  const isAgentCoupon = owner !== "admin";
  const [search, setSearch] = useState("");
  const [services, setServices] = useState<Service[]>([]);
  const [all, setAll] = useState(initialCoupon?.allServices ?? false);
  const [selected, setSelected] = useState<string[]>(
    initialCoupon?.serviceIds ?? [],
  );
  const [until, setUntil] = useState(initialCoupon?.expiresOn ?? "");
  const [limit, setLimit] = useState(String(initialCoupon?.maxUses ?? ""));
  const [per, setPer] = useState(String(initialCoupon?.perCustomer ?? ""));
  useEffect(() => {
    let active = true;
    getServices(true)
      .then((list) => {
        if (!active) return;
        setServices(list);
        if (!initialCoupon?.serviceIds.length)
          setSelected(
            list.filter((x) => x.code === "SAFAR_SURAKSHA").map((x) => x._id),
          );
      })
      .catch(() => {
        if (active) setError("Could not load services.");
      });
    return () => {
      active = false;
    };
  }, [initialCoupon]);

  const handleOwnerChange = (value: Owner) => {
    setOwner(value);
    setSearch("");
    setAgentId(""); // an admin coupon has no agent
  };

  const validate = (): string => {
    if (!services.length || (!all && !selected.length))
      return "Select at least one service.";
    if ([limit, per].some((x) => x && (!Number.isSafeInteger(+x) || +x < 1)))
      return "Limits must be positive whole numbers.";
    if (per && limit && +per > +limit)
      return "Customer limit cannot exceed total uses.";
    if (isAgentCoupon && !agentId) return "Please select a partner.";

    if (!CODE_PATTERN.test(code)) {
      return "Coupon code must be 3-30 characters: letters, numbers, - or _.";
    }

    const value = Number(amount);

    if (
      !amount ||
      !Number.isFinite(value) ||
      value < 1 ||
      Math.abs(value * 100 - Math.round(value * 100)) > 1e-6 ||
      value > AMOUNT_MAX
    ) {
      return "Enter at least ₹1 with up to two decimal places.";
    }

    return "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving) return;

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setIsSaving(true);

    try {
      await onSubmit({
        owner: isAgentCoupon ? "agent" : "admin",
        allServices: all,
        serviceIds: all ? [] : selected,
        expiresOn: until || null,
        maxUses: limit ? +limit : null,
        perCustomer: per ? +per : null,
        code,
        ...(isAgentCoupon ? { agentId } : {}),
        discountAmount: Number(amount),
        status,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save coupon.");
      setIsSaving(false);
    }
  };

  const agentHint =
    agentsState === "loading"
      ? "Loading agents..."
      : agentsState === "error"
        ? "Could not load agents. Please refresh the page."
        : agents.length === 0
          ? "No active agents yet. Add or activate an agent first."
          : "Select an active partner. Commission follows Business Rules.";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Coupon details</CardTitle>
        <CardDescription>
          {isAgentCoupon
            ? "Commission follows Business Rules for verified paid sales."
            : "An admin coupon gives the driver a discount. No agent earns commission on it."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {error && (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Who the coupon belongs to */}
          <fieldset className="space-y-2" disabled={isSaving}>
            <legend className="text-sm font-medium leading-none">
              Coupon for
            </legend>

            <div
              className="flex flex-wrap gap-4 pt-1"
              role="radiogroup"
              aria-label="Coupon for"
            >
              {OWNER_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`coupon-owner-${option.value}`}
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <input
                    id={`coupon-owner-${option.value}`}
                    type="radio"
                    name="coupon-owner"
                    value={option.value}
                    checked={owner === option.value}
                    onChange={() => handleOwnerChange(option.value)}
                    className="h-4 w-4 accent-primary"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          {/* Only for agent coupons — comes before the coupon code */}
          {isAgentCoupon && (
            <div className="space-y-2">
              <Label htmlFor="coupon-agent">Partner</Label>
              <Input
                type="search"
                placeholder="Search partner by name, mobile or email"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setAgentId("");
                }}
              />
              <select
                id="coupon-agent"
                value={agentId}
                onChange={(e) => setAgentId(e.target.value)}
                disabled={
                  isSaving || agentsState !== "ready" || agents.length === 0
                }
                className={selectClass}
              >
                <option value="">Select a partner</option>

                {agents
                  .filter(
                    (a) =>
                      a.role ===
                        (owner === "franchise"
                          ? "off_role_agent"
                          : "on_role_agent") &&
                      [a.name, a.email, a.phone]
                        .join(" ")
                        .toLowerCase()
                        .includes(search.trim().toLowerCase()),
                  )
                  .map((agent) => (
                    <option key={agent._id} value={agent._id}>
                      {agent.name} · {agent.phone} — {ROLE_LABELS[agent.role]}
                      {agent.status === "active" ? "" : " (inactive)"}
                    </option>
                  ))}
              </select>
              <p className="text-xs text-muted-foreground">{agentHint}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="coupon-code">Coupon code</Label>
            <Input
              id="coupon-code"
              value={code}
              onChange={(e) =>
                setCode(
                  e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""),
                )
              }
              placeholder={isAgentCoupon ? "e.g. RAMESH100" : "e.g. WELCOME100"}
              maxLength={30}
              autoComplete="off"
              disabled={isSaving}
              className="font-mono uppercase"
            />
            <p className="text-xs text-muted-foreground">
              Letters, numbers, - and _ only. The driver types this at checkout.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="coupon-amount">Customer discount (₹)</Label>
              <div className="flex gap-2">
                <span className="flex h-9 items-center rounded-md border border-input px-3 text-sm text-muted-foreground">
                  ₹
                </span>
                <Input
                  id="coupon-amount"
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={AMOUNT_MAX}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 100"
                  disabled={isSaving}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {isAgentCoupon
                  ? "Applied before GST. Partner commission is calculated separately."
                  : "Taken off the driver's total."}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="coupon-status">Status</Label>
              <select
                id="coupon-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as CouponStatus)}
                disabled={isSaving}
                className={selectClass}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset className="space-y-3 rounded-lg border p-4">
            <legend className="text-sm font-semibold">
              Applicable services
            </legend>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={all}
                onChange={(e) => setAll(e.target.checked)}
              />
              All services, including future services
            </label>
            {services.map((x) => (
              <label key={x._id} className="flex gap-2 text-sm">
                <input
                  type="checkbox"
                  disabled={all}
                  checked={all || selected.includes(x._id)}
                  onChange={(e) =>
                    setSelected(
                      e.target.checked
                        ? [...selected, x._id]
                        : selected.filter((id) => id !== x._id),
                    )
                  }
                />
                {x.name}
              </label>
            ))}
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-2 text-sm">
              Valid through (IST)
              <Input
                type="date"
                value={until}
                onChange={(e) => setUntil(e.target.value)}
              />
            </label>
            <label className="space-y-2 text-sm">
              Total uses
              <Input
                type="number"
                min="1"
                placeholder="Unlimited"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
              />
            </label>
            <label className="space-y-2 text-sm">
              Uses per mobile
              <Input
                type="number"
                min="1"
                placeholder="Unlimited"
                value={per}
                onChange={(e) => setPer(e.target.value)}
              />
            </label>
          </div>
          <p className="text-xs text-muted-foreground">
            Leave expiry and limits blank for unrestricted use. Confirmed ₹0
            purchases also use a coupon.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <Button asChild type="button" variant="outline" disabled={isSaving}>
              <Link to="/admin/coupons">Cancel</Link>
            </Button>

            <Button type="submit" disabled={isSaving}>
              {isSaving
                ? "Saving..."
                : isEdit
                  ? "Update coupon"
                  : "Save coupon"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
