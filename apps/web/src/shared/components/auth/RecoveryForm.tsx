import { useCompany } from "@/shared/api/companySettings";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/shared/components/ui/card";

function PasswordField({ id, label }: { id: string; label: string }) {
  const [visible, toggle] = useState(false);
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          name={id}
          required
          autoComplete="new-password"
          minLength={8}
          type={visible ? "text" : "password"}
          className="pr-12"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute inset-y-0 right-0 h-full"
          aria-label={(visible ? "Hide " : "Show ") + label}
          onClick={() => toggle(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      </div>
    </div>
  );
}
export function RecoveryForm({
  mode,
  portal = "admin",
}: {
  portal?: "admin" | "agent" | "franchise";
  mode: "forgot" | "reset";
}) {
  const brand = useCompany()?.brandName ?? "WAHANO";
  const reset = mode === "reset";
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!reset) return;
    const value = window.location.hash.slice(1);
    setToken(
      (previous) => previous ?? (/^[a-f0-9]{64}$/.test(value) ? value : ""),
    );
    if (value)
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname,
      );
  }, [reset]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    const confirmPassword = data.get("confirmPassword");
    if (reset && password !== confirmPassword)
      return setError("Passwords do not match.");
    if (
      reset &&
      (password.trim().length < 8 ||
        new TextEncoder().encode(password).length > 72)
    )
      return setError("Use at least 8 characters and at most 72 bytes.");
    setBusy(true);
    setError("");
    try {
      const response = await apiRequest<{ message: string }>(
        "/api/auth/" + mode + "-password",
        {
          method: "POST",
          body: reset
            ? { token, password, confirmPassword }
            : { email: data.get("email"), portal },
        },
      );
      setNotice(response.message);
      setToken(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again later.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardDescription>
            {brand} · {portal}
          </CardDescription>
          <CardTitle className="text-xl">
            {reset ? "Reset Password" : "Forgot Password?"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {notice ? (
            <p role="status">{notice}</p>
          ) : reset && !token ? (
            <p role="status">
              {token === null
                ? "Opening link…"
                : "This link is invalid. Request a new link below."}
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              {reset ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    Use at least 8 characters, up to 72 bytes.
                  </p>
                  <PasswordField id="password" label="New Password" />
                  <PasswordField
                    id="confirmPassword"
                    label="Confirm New Password"
                  />
                </>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="email">Registered Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    placeholder="you@example.com"
                  />
                </div>
              )}
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <Button type="submit" disabled={busy} className="w-full">
                {busy
                  ? "Please wait…"
                  : reset
                    ? "Reset Password"
                    : "Send Reset Link"}
              </Button>
            </form>
          )}
          <div className="flex justify-center gap-4 text-sm text-primary">
            {reset && !notice && (
              <a href={"/wahano/" + portal + "/forgot-password"}>
                Request a new link
              </a>
            )}
            <a href={"/wahano/" + portal + "/login"}>Back to Login</a>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
