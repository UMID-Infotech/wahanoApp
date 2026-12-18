import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CircleHelp, ShieldCheck, UserRound } from "lucide-react";

import { SafarSurakshaBottomNav } from "@/features/website/safar-suraksha/components/SafarSurakshaBottomNav";
import { SafarSurakshaHeader } from "@/features/website/safar-suraksha/components/SafarSurakshaHeader";
import siteData from "@/features/website/safar-suraksha/data/common/site.json";
import { SafarSurakshaLanguageProvider } from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageProvider";
import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";

export const Route = createFileRoute("/wahano-safar-suraksha/profile")({
  component: ProfileRoute,
});

function ProfileRoute() {
  return (
    <SafarSurakshaLanguageProvider>
      <ProfilePage />
    </SafarSurakshaLanguageProvider>
  );
}

function ProfilePage() {
  const { getText } = useSafarSurakshaText();

  return (
    <div
      className="min-h-screen bg-section text-ink"
      style={{ colorScheme: "light" }}
    >
      <SafarSurakshaHeader />

      <main className="mx-auto max-w-2xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-8 sm:px-6 sm:pt-14 lg:pb-20">
        <div className="rounded-[28px] border border-copy-200 bg-paper p-5 shadow-sm sm:p-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <UserRound className="h-8 w-8" />
          </div>

          <p className="mt-6 text-sm font-black uppercase tracking-[0.12em] text-brand-700">
            {getText({
              hinglish: "My Profile",
              hi: "मेरी प्रोफ़ाइल",
              en: "My Profile",
            })}
          </p>

          <h1 className="mt-2 text-[2rem] font-black leading-[1.1] tracking-[-0.04em] sm:text-4xl">
            {getText({
              hinglish: "Wahano mein welcome",
              hi: "वाहनो में आपका स्वागत है",
              en: "Welcome to Wahano",
            })}
          </h1>

          <p className="mt-3 text-sm leading-6 text-copy-600 sm:text-base">
            {getText({
              hinglish: "Login karne ke liye apna role chunein.",
              hi: "लॉगिन करने के लिए अपनी भूमिका चुनें।",
              en: "Choose how you want to log in.",
            })}
          </p>

          <div className="mt-6 grid gap-3">
            <a
              href="/wahano/driver/login"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-base font-black text-paper shadow-md shadow-brand-600/15 transition hover:bg-brand-hover"
            >
              {getText({
                hinglish: "Driver Login",
                hi: "ड्राइवर लॉगिन",
                en: "Driver Login",
              })}
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href="/wahano/agent/login"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-brand-600 bg-paper px-5 text-base font-black text-brand-700 transition hover:bg-brand-50"
            >
              {getText({
                hinglish: "Agent Login",
                hi: "एजेंट लॉगिन",
                en: "Agent Login",
              })}
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              className="rounded-xl border p-3 text-center font-bold"
              href="/wahano/franchise/login"
            >
              Franchise Login
            </a>
            <a
              className="text-center text-sm underline"
              href={siteData.routes.externalLogin}
            >
              Lawyered · Safar Suraksha
            </a>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-copy-200 bg-paper p-4">
            <ShieldCheck className="h-6 w-6 text-brand-700" />
            <p className="mt-3 text-sm font-bold text-copy-900">
              {getText({
                hinglish: "My Protection",
                hi: "मेरी सुरक्षा",
                en: "My Protection",
              })}
            </p>
          </div>

          <div className="rounded-2xl border border-copy-200 bg-paper p-4">
            <CircleHelp className="h-6 w-6 text-brand-700" />
            <p className="mt-3 text-sm font-bold text-copy-900">
              {getText({
                hinglish: "Help & Support",
                hi: "सहायता",
                en: "Help & Support",
              })}
            </p>
          </div>
        </div>
      </main>

      <SafarSurakshaBottomNav />
    </div>
  );
}
