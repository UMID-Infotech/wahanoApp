// src/components/admin/AgentForm.tsx
//
// The agent form used by BOTH
//   /admin/agents/new          (mode="create")
//   /admin/agents/:id/edit     (mode="edit", pre-filled from `initialAgent`)
//
// Same fields as the public "Become an agent" form, plus a Role dropdown (On-role / Off-role),
// a Status dropdown, State + City dropdowns and the agent's coupon (code, discount, status)
// which is saved in the coupons collection. In edit mode the password is optional.
import { Link } from "@tanstack/react-router";
import { CircleAlert, RefreshCw } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { INDIA_STATES, getCitiesForState } from "@/data/indiaStatesCities";
import {
  type AdminAgent,
  type AgentCoupon,
  type AgentRole,
  type AgentStatus,
  type UpdateAgentInput,
} from "@/services/agentService";

// Keep in sync with AGENT_LIMITS in server/models/Agent.ts
const LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  passwordMin: 8,
  passwordMax: 72,
  messageMin: 5,
  messageMax: 1000,
};

// Keep in sync with COUPON_LIMITS / COUPON_CODE_PATTERN in server/models/Coupon.ts
const COUPON_CODE_PATTERN = /^[A-Z0-9_-]{3,30}$/;
const COUPON_CODE_MAX = 30;
const DISCOUNT_MAX = 1_000_000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[6-9]\d{9}$/;

const ROLE_OPTIONS: Array<{ value: AgentRole; label: string }> = [
  { value: "off_role_agent", label: "Off-role" },
  { value: "on_role_agent", label: "On-role" },
];

const STATUS_OPTIONS: Array<{ value: AgentStatus; label: string }> = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const COUPON_STATUS_OPTIONS: Array<{ value: AgentCoupon["status"]; label: string }> = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

// Same look as the Input component, for a native <select>
const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

// 3 random digits, e.g. "407"
const randomDigits = (): string => String(Math.floor(Math.random() * 900) + 100);

// First 3 letters of the agent's name + 3 digits: "Rahul Sharma" + "407" -> "RAH407"
const buildCouponCode = (name: string, digits: string): string => {
  const letters = name
    .replace(/[^a-zA-Z]/g, "")
    .slice(0, 3)
    .toUpperCase();

  return letters ? `${letters}${digits}` : "";
};

interface AgentFormProps {
  mode: "create" | "edit";
  // Required for mode="edit": the agent whose values pre-fill the form
  initialAgent?: AdminAgent;
  // Called with the cleaned-up values (`password` is left out when blank in edit mode).
  // Throw (or reject) to show the error in the form; when it resolves the parent page
  // is responsible for navigating away.
  onSubmit: (payload: UpdateAgentInput) => Promise<void>;
}

export function AgentForm({ mode, initialAgent, onSubmit }: AgentFormProps) {
  const isEdit = mode === "edit";

  const [name, setName] = useState(initialAgent?.name ?? "");
  const [email, setEmail] = useState(initialAgent?.email ?? "");
  const [phone, setPhone] = useState(initialAgent?.phone ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AgentRole>(initialAgent?.role ?? "off_role_agent");
  // Only active / inactive can be chosen; any other status is shown as inactive
  const [status, setStatus] = useState<AgentStatus>(
    initialAgent ? (initialAgent.status === "active" ? "active" : "inactive") : "active",
  ); // active by default when adding
  const [state, setState] = useState(initialAgent?.state ?? "");
  const [city, setCity] = useState(initialAgent?.city ?? "");
  const [message, setMessage] = useState(initialAgent?.message ?? "");

  // Coupon: the code follows the name until the admin types their own code.
  // When editing, the agent's saved code is kept until "Regenerate" is clicked.
  const [digits, setDigits] = useState(randomDigits);
  const [customCode, setCustomCode] = useState<string | null>(initialAgent?.coupon?.code ?? null);
  const [discount, setDiscount] = useState(
    initialAgent?.coupon ? String(initialAgent.coupon.discountAmount) : "",
  );
  const [couponStatus, setCouponStatus] = useState<AgentCoupon["status"]>(
    initialAgent?.coupon?.status ?? "active", // active by default
  );

  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const cities = useMemo(() => getCitiesForState(state), [state]);

  const autoCode = buildCouponCode(name, digits);
  const couponCode = customCode ?? autoCode;
  const isCodeCustom = customCode !== null;

  const handleStateChange = (value: string) => {
    setState(value);
    setCity(""); // the old city does not belong to the new state
  };

  const handleCodeChange = (value: string) => {
    setCustomCode(
      value
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, "")
        .slice(0, COUPON_CODE_MAX),
    );
  };

  // Back to the automatic code (first 3 letters of the name + fresh 3 digits)
  const handleRegenerate = () => {
    setCustomCode(null);
    setDigits(randomDigits());
  };

  const validate = (): string => {
    const trimmedName = name.trim();
    if (trimmedName.length < LIMITS.nameMin || trimmedName.length > LIMITS.nameMax) {
      return "Please enter the agent's full name.";
    }

    const trimmedEmail = email.trim();
    if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > LIMITS.emailMax) {
      return "Please enter a valid email address.";
    }

    if (!PHONE_PATTERN.test(phone)) {
      return "Please enter a valid 10-digit mobile number.";
    }

    // When editing, a blank password means "keep the current one"
    if (
      (!isEdit || password.length > 0) &&
      (password.length < LIMITS.passwordMin || password.length > LIMITS.passwordMax)
    ) {
      return `Password must be between ${LIMITS.passwordMin} and ${LIMITS.passwordMax} characters.`;
    }

    if (!state) return "Please select a state.";

    if (!city) return "Please select a city.";

    if (!COUPON_CODE_PATTERN.test(couponCode)) {
      return "Coupon code must be 3-30 characters: letters, numbers, - or _.";
    }

    const discountValue = Number(discount);
    if (
      !discount ||
      !Number.isFinite(discountValue) ||
      discountValue <= 0 ||
      discountValue > DISCOUNT_MAX
    ) {
      return "Please enter a valid discount greater than 0.";
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length < LIMITS.messageMin || trimmedMessage.length > LIMITS.messageMax) {
      return `Message must be between ${LIMITS.messageMin} and ${LIMITS.messageMax} characters.`;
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

    const payload: UpdateAgentInput = {
      name: name.trim(),
      email: email.trim(),
      phone,
      role,
      status,
      state,
      city,
      couponCode,
      discountAmount: Number(discount),
      couponStatus,
      message: message.trim(),
    };

    if (password) payload.password = password;

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save agent.");
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {error && (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="agent-name">Name</Label>
              <Input
                id="agent-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter the full name"
                maxLength={LIMITS.nameMax}
                autoComplete="off"
                disabled={isSaving}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="agent-email">Email</Label>
                <Input
                  id="agent-email"
                  type="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="agent@example.com"
                  maxLength={LIMITS.emailMax}
                  autoComplete="off"
                  disabled={isSaving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="agent-phone">Contact number</Label>
                <div className="flex gap-2">
                  <span className="flex h-9 items-center rounded-md border border-input px-3 text-sm text-muted-foreground">
                    +91
                  </span>
                  <Input
                    id="agent-phone"
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="10 digit mobile number"
                    maxLength={10}
                    autoComplete="off"
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="agent-password">
                Password{" "}
                {isEdit && <span className="font-normal text-muted-foreground">(optional)</span>}
              </Label>
              <Input
                id="agent-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  isEdit ? "Leave blank to keep the current password" : "At least 8 characters"
                }
                maxLength={LIMITS.passwordMax}
                autoComplete="new-password"
                disabled={isSaving}
              />
              <p className="text-xs text-muted-foreground">
                {isEdit
                  ? "Only fill this in to set a new password for the agent."
                  : "The agent uses this password to log in."}
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="agent-role">Role</Label>
                <select
                  id="agent-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as AgentRole)}
                  disabled={isSaving}
                  className={selectClass}
                >
                  {ROLE_OPTIONS.map((option) => (
                    <option className="text-slate-600" key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="agent-status">Status</Label>
                <select
                  id="agent-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AgentStatus)}
                  disabled={isSaving}
                  className={selectClass}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option className="text-slate-600" key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="agent-state">State</Label>
                <select
                  id="agent-state"
                  value={state}
                  onChange={(e) => handleStateChange(e.target.value)}
                  disabled={isSaving}
                  className={selectClass}
                >
                  <option value="">Select state</option>
                  {INDIA_STATES.map((item) => (
                    <option className="text-slate-600" key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="agent-city">City</Label>
                <select
                  id="agent-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  disabled={isSaving || !state}
                  className={selectClass}
                >
                  <option value="">{state ? "Select city" : "Select a state first"}</option>
                  {cities.map((item) => (
                    <option className="text-slate-600" key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* ---- Coupon (saved in the same coupons collection as /admin/coupons) ---- */}
            <div className="space-y-5 rounded-lg border p-4">
              <div>
                <h2 className="text-sm font-semibold">Agent coupon</h2>
                <p className="text-xs text-muted-foreground">
                  Drivers enter this code at checkout. The code is generated from the agent&apos;s
                  name, but you can type your own.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="coupon-code">Coupon code</Label>
                <div className="flex gap-2">
                  <Input
                    id="coupon-code"
                    value={couponCode}
                    onChange={(e) => handleCodeChange(e.target.value)}
                    placeholder="Type the name to generate a code"
                    maxLength={COUPON_CODE_MAX}
                    autoComplete="off"
                    spellCheck={false}
                    className="font-mono uppercase"
                    disabled={isSaving}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleRegenerate}
                    disabled={isSaving}
                    title="Generate a new code from the name"
                  >
                    <RefreshCw />
                    Regenerate
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  {isCodeCustom
                    ? "Custom code. Click Regenerate to go back to the automatic code."
                    : "Automatic: first 3 letters of the name + 3 digits. You can edit it."}
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="coupon-discount">Discount (₹)</Label>
                  <div className="flex gap-2">
                    <span className="flex h-9 items-center rounded-md border border-input px-3 text-sm text-muted-foreground">
                      ₹
                    </span>
                    <Input
                      id="coupon-discount"
                      type="number"
                      inputMode="decimal"
                      min={1}
                      max={DISCOUNT_MAX}
                      step="any"
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                      placeholder="e.g. 100"
                      disabled={isSaving}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="coupon-status">Coupon status</Label>
                  <select
                    id="coupon-status"
                    value={couponStatus}
                    onChange={(e) => setCouponStatus(e.target.value as AgentCoupon["status"])}
                    disabled={isSaving}
                    className={selectClass}
                  >
                    {COUPON_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="agent-message">Message</Label>
              <Textarea
                id="agent-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="A little about the agent (experience, area they work in)"
                rows={4}
                maxLength={LIMITS.messageMax}
                disabled={isSaving}
              />
              <p className="text-right text-xs text-muted-foreground">
                {message.length}/{LIMITS.messageMax}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button asChild type="button" variant="outline" disabled={isSaving}>
                <Link to="/admin/agents">Cancel</Link>
              </Button>

              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : isEdit ? "Update agent" : "Save agent"}
              </Button>
            </div>
          </form>
  );
}