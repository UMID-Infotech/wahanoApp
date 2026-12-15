//
// /safar-suraksha/agent-login — login page for AGENTS and DRIVERS (mobile number + password).
// The admin login page (apps/web/src/routes/login.tsx) is separate and unchanged.
import { Navigate, createFileRoute, useNavigate } from "@tanstack/react-router";
import { CircleAlert, Eye, EyeOff, LogIn, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { useAuth } from "@/shared/context/AuthContext";
import { SafarSurakshaBottomNav } from "@/features/website/safar-suraksha/components/SafarSurakshaBottomNav";
import { SafarSurakshaHeader } from "@/features/website/safar-suraksha/components/SafarSurakshaHeader";
import { SafarSurakshaLanguageProvider } from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageProvider";
import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";
import { ROLES, ROLE_HOME } from "@/shared/types/auth";

export const Route = createFileRoute("/wahano-safar-suraksha/agent-login")({
  component: AgentLoginRoute,
  head: () => ({
    meta: [
      { title: "Agent & Driver Login | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function AgentLoginRoute() {
  return (
    <SafarSurakshaLanguageProvider>
      <AgentLoginPage />
    </SafarSurakshaLanguageProvider>
  );
}

function AgentLoginPage() {
  const { getText } = useSafarSurakshaText();
  const { user, loginWithMobile } = useAuth();
  const navigate = useNavigate();

  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Already logged in as an agent / driver -> go straight to their dashboard.
  // An admin session is NOT redirected: this page must stay usable for agent / driver
  // login even while an admin is signed in in the same browser.
  if (user && user.role !== ROLES.ADMIN) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  const isAdminSession = user?.role === ROLES.ADMIN;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError(
        getText({
          hinglish: "Kripya sahi 10 digit ka mobile number daalein.",
          hi: "कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।",
          en: "Please enter a valid 10-digit mobile number.",
        }),
      );
      return;
    }

    setIsLoading(true);

    try {
      const loggedInUser = await loginWithMobile(mobile, password);
      await navigate({ to: ROLE_HOME[loggedInUser.role], replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to login.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#f8fbf9] text-slate-950"
      style={{ colorScheme: "light" }}
    >
      <SafarSurakshaHeader />

      <main className="mx-auto max-w-md px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-8 sm:px-6 sm:pt-14 lg:pb-20">
        <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <ShieldCheck className="h-7 w-7" />
          </div>

          <p className="mt-5 text-sm font-black uppercase tracking-[0.12em] text-emerald-700">
            {getText({
              hinglish: "Agent / Driver Login",
              hi: "एजेंट / ड्राइवर लॉगिन",
              en: "Agent / Driver Login",
            })}
          </p>

          <h1 className="mt-2 text-[1.75rem] font-black leading-[1.15] tracking-[-0.03em] sm:text-3xl">
            {getText({
              hinglish: "Apne account mein login karein",
              hi: "अपने अकाउंट में लॉगिन करें",
              en: "Sign in to your account",
            })}
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            {getText({
              hinglish: "Apna registered mobile number aur password daalein.",
              hi: "अपना रजिस्टर्ड मोबाइल नंबर और पासवर्ड दर्ज करें।",
              en: "Enter your registered mobile number and password.",
            })}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            {isAdminSession && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
                {getText({
                  hinglish:
                    "Aap abhi Admin ke roop mein logged in hain. Agent / Driver login karne par admin session replace ho jayega.",
                  hi: "आप अभी एडमिन के रूप में लॉगिन हैं। एजेंट / ड्राइवर लॉगिन करने पर एडमिन सेशन बदल जाएगा।",
                  en: "You are currently signed in as Admin. Logging in as an agent / driver will replace the admin session.",
                })}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
              >
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label
                htmlFor="mobile"
                className="text-sm font-bold text-slate-800"
              >
                {getText({
                  hinglish: "Mobile Number",
                  hi: "मोबाइल नंबर",
                  en: "Mobile Number",
                })}
              </label>

              <div className="flex h-12 items-center overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/20">
                <span className="flex h-full items-center border-r border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-600">
                  +91
                </span>

                <input
                  id="mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) =>
                    setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  placeholder="9876543210"
                  required
                  disabled={isLoading}
                  className="h-full min-w-0 flex-1 bg-transparent px-3 text-base text-slate-950 outline-none placeholder:text-slate-400 disabled:opacity-60"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="text-sm font-bold text-slate-800"
              >
                {getText({
                  hinglish: "Password",
                  hi: "पासवर्ड",
                  en: "Password",
                })}
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={getText({
                    hinglish: "Apna password daalein",
                    hi: "अपना पासवर्ड दर्ज करें",
                    en: "Enter your password",
                  })}
                  autoComplete="current-password"
                  required
                  disabled={isLoading}
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 pr-12 text-base text-slate-950 outline-none placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-500 transition hover:text-emerald-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-base font-black text-white shadow-md shadow-emerald-600/15 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <LogIn className="h-5 w-5" />
              {isLoading
                ? getText({
                    hinglish: "Login ho raha hai...",
                    hi: "लॉगिन हो रहा है...",
                    en: "Signing in...",
                  })
                : getText({
                    hinglish: "Login",
                    hi: "लॉगिन",
                    en: "Login",
                  })}
            </button>
          </form>
        </div>
      </main>

      <SafarSurakshaBottomNav />
    </div>
  );
}
