//
// The form on /admin/users/:id/edit, pre-filled from `initialUser`.
// The admin can change name, email, mobile number, role, status and set a NEW password
// (the eye button shows what was typed). A blank password keeps the current one.
import { Link } from "@tanstack/react-router";
import { CircleAlert } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { PasswordInput } from "@/shared/components/ui/password-input";
import { type AdminUser, type UpdateUserInput } from "@/shared/api/userService";
import {
  ROLE_LABELS,
  ROLES,
  USER_STATUS,
  type Role,
  type UserStatus,
} from "@/shared/types/auth";

// Keep in sync with AGENT_LIMITS in server/modules/agents/Agent.ts
const LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  passwordMin: 8,
  passwordMax: 72,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[6-9]\d{9}$/;

const ROLE_OPTIONS: Array<{ value: Role; label: string }> = [
  { value: ROLES.SUB_ADMIN, label: "Sub-Admin" },
  { value: ROLES.ADMIN, label: ROLE_LABELS.admin },
  { value: ROLES.ON_ROLE_AGENT, label: ROLE_LABELS.on_role_agent },
  { value: ROLES.OFF_ROLE_AGENT, label: ROLE_LABELS.off_role_agent },
  { value: ROLES.DRIVER, label: ROLE_LABELS.driver },
];

const STATUS_OPTIONS: Array<{ value: UserStatus; label: string }> = [
  { value: USER_STATUS.ACTIVE, label: "Active" },
  { value: USER_STATUS.INACTIVE, label: "Inactive" },
  { value: USER_STATUS.PENDING, label: "Pending" },
  { value: USER_STATUS.SUSPENDED, label: "Suspended" },
];

// Same look as the Input component, for a native <select>
const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

interface UserFormProps {
  creating?: boolean;
  onCancel?: () => void;
  initialUser: AdminUser;
  // True when the user being edited is the logged-in admin (role + status are then locked)
  isSelf?: boolean;
  // Throw (or reject) to show the error in the form; when it resolves the parent page
  // is responsible for navigating away.
  onSubmit: (payload: UpdateUserInput) => Promise<void>;
}

export function UserForm({
  initialUser,
  creating = false,
  onCancel,
  isSelf = false,
  onSubmit,
}: UserFormProps) {
  const [name, setName] = useState(initialUser.name);
  const [email, setEmail] = useState(initialUser.email);
  const [phone, setPhone] = useState(initialUser.phone);
  const [permissions, change] = useState<string[]>(
    initialUser.reviewPermissions ?? [],
  );
  const [role, setRole] = useState<Role>(initialUser.role);
  const [status, setStatus] = useState<UserStatus>(initialUser.status);
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const validate = (): string => {
    const trimmedName = name.trim();
    if (
      trimmedName.length < LIMITS.nameMin ||
      trimmedName.length > LIMITS.nameMax
    ) {
      return "Please enter the user's full name.";
    }

    const trimmedEmail = email.trim();
    if (
      !EMAIL_PATTERN.test(trimmedEmail) ||
      trimmedEmail.length > LIMITS.emailMax
    ) {
      return "Please enter a valid email address.";
    }

    // The number is optional, but when it is filled in (and changed) it must be valid
    if (phone && phone !== initialUser.phone && !PHONE_PATTERN.test(phone)) {
      return "Please enter a valid 10-digit mobile number.";
    }

    if (creating && !password) return "Enter an initial password.";
    // A blank password means "keep the current one"
    if (
      password.length > 0 &&
      (password.length < LIMITS.passwordMin ||
        password.length > LIMITS.passwordMax)
    ) {
      return `Password must be between ${LIMITS.passwordMin} and ${LIMITS.passwordMax} characters.`;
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

    const payload: UpdateUserInput = {
      name: name.trim(),
      email: email.trim(),
      phone,
      role,
      ...(role === ROLES.SUB_ADMIN ? { reviewPermissions: permissions } : {}),
      status,
    };

    if (password) payload.password = password;

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save the user.");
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
        <Label htmlFor="user-name">Name</Label>
        <Input
          id="user-name"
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
          <Label htmlFor="user-email">Email</Label>
          <Input
            id="user-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
            maxLength={LIMITS.emailMax}
            autoComplete="off"
            disabled={isSaving}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="user-phone">
            Contact number{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </Label>
          <div className="flex gap-2">
            <span className="flex h-9 items-center rounded-md border border-input px-3 text-sm text-muted-foreground">
              +91
            </span>
            <Input
              id="user-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="10 digit mobile number"
              maxLength={10}
              autoComplete="off"
              disabled={isSaving}
            />
          </div>
        </div>
      </div>

      {role === ROLES.SUB_ADMIN && (
        <fieldset
          disabled={isSaving || isSelf}
          className="space-y-3 rounded-xl border p-4"
        >
          <legend className="font-semibold">Staff access</legend>
          <p className="text-sm text-muted-foreground">
            Select only the required features. Saving permission changes signs
            this user out.
          </p>
          {Object.entries({
            drivers: "View driver directory",
            agents: "View agent directory",
            franchises: "View franchise directory",
            registrations: "View franchise requests",
            approveRegistrations: "Approve or reject franchise requests",
            services: "View services and prices",
            createServices: "Create services",
            editServices: "Edit services and plan pricing",
            salesSummary: "View sales totals by service",
            commissions: "View commission totals by service",
            reviews: "Read reviews",
            moderate: "View passenger contact and moderate reviews",
            rides: "Monitor rides",
            subscriptions: "View subscriptions and payments",
            discount: "Manage driver discounts",
            trials: "View trial balances",
            grant: "Allocate trial rides",
            pricing: "Manage plans and pricing",
            complaints: "View complaints and driver history",
            manageComplaints: "Update complaint status and resolution",
            dashboard: "View business dashboard",
            profit: "View estimated profit and margins",
            finance: "Read payments and financial reports",
            requests: "Create and cancel custom payment requests",
            export: "Export financial reports",
          }).map(([key, label]) => {
            const parent: Record<string, string> = {
              approveRegistrations: "registrations",
              createServices: "services",
              editServices: "services",
              manageComplaints: "complaints",
              profit: "finance",
              requests: "finance",
              export: "finance",
              moderate: "reviews",
              discount: "subscriptions",
              grant: "trials",
            };
            return (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={permissions.includes(key)}
                  disabled={
                    !!parent[key] && !permissions.includes(parent[key]!)
                  }
                  onChange={(e) =>
                    change(
                      e.target.checked
                        ? [...permissions, key]
                        : permissions.filter(
                            (p) => p !== key && parent[p] !== key,
                          ),
                    )
                  }
                />
                {label}
              </label>
            );
          })}
        </fieldset>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="user-role">Role</Label>
          <select
            id="user-role"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            disabled={creating || isSaving || isSelf}
            className={selectClass}
          >
            {ROLE_OPTIONS.map((option) => (
              <option
                className="text-copy-600"
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="user-status">Status</Label>
          <select
            id="user-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as UserStatus)}
            disabled={isSaving || isSelf}
            className={selectClass}
          >
            {STATUS_OPTIONS.map((option) => (
              <option
                className="text-copy-600"
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isSelf && (
        <p className="-mt-2 text-xs text-muted-foreground">
          This is your own account, so your role and status cannot be changed
          here.
        </p>
      )}

      <div className="space-y-2">
        <Label htmlFor="user-password">
          New password{" "}
          <span className="font-normal text-muted-foreground">
            {creating ? "(required)" : "(optional)"}
          </span>
        </Label>
        <PasswordInput
          id="user-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={
            creating
              ? "At least 8 characters"
              : "Leave blank to keep the current password"
          }
          maxLength={LIMITS.passwordMax}
          autoComplete="new-password"
          disabled={isSaving}
        />
        <p className="text-xs text-muted-foreground">
          {creating ? (
            "Use a unique initial password. The user can reset it by email."
          ) : (
            <>
              Only fill this in to set a new password. Use the eye icon to see
              what you typed. The current password cannot be shown because it is
              stored securely.
            </>
          )}
        </p>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        {creating ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancel
          </Button>
        ) : (
          <Button asChild type="button" variant="outline" disabled={isSaving}>
            <Link to="/admin/users">Cancel</Link>
          </Button>
        )}

        <Button type="submit" disabled={isSaving}>
          {isSaving
            ? "Saving..."
            : creating
              ? "Create sub-admin"
              : "Update user"}
        </Button>
      </div>
    </form>
  );
}
