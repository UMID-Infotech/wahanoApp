import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Headset,
  ShieldCheck,
  UserRoundPlus,
} from "lucide-react";

import { AgentRequestForm } from "@/features/website/safar-suraksha/components/AgentRequestForm";
import { SafarSurakshaBottomNav } from "@/features/website/safar-suraksha/components/SafarSurakshaBottomNav";
import { SafarSurakshaHeader } from "@/features/website/safar-suraksha/components/SafarSurakshaHeader";
import { SafarSurakshaLanguageProvider } from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageProvider";
import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";

export const Route = createFileRoute("/wahano-safar-suraksha/become-agent")({
  component: BecomeAgentRoute,
});

function BecomeAgentRoute() {
  return (
    <SafarSurakshaLanguageProvider>
      <BecomeAgentPage />
    </SafarSurakshaLanguageProvider>
  );
}

function BecomeAgentPage() {
  const { getText } = useSafarSurakshaText();

  const steps = [
    {
      icon: UserRoundPlus,
      title: getText({
        hinglish: "Agent Registration",
        hi: "एजेंट रजिस्ट्रेशन",
        en: "Agent Registration",
      }),
      description: getText({
        hinglish: "Apni details share karke agent process start karein.",
        hi: "अपनी जानकारी साझा करके एजेंट प्रक्रिया शुरू करें।",
        en: "Share your details to start the agent process.",
      }),
    },
    {
      icon: ShieldCheck,
      title: getText({
        hinglish: "Driver Protection",
        hi: "ड्राइवर सुरक्षा",
        en: "Driver Protection",
      }),
      description: getText({
        hinglish: "Drivers ko available protection plans samjhaayein.",
        hi: "ड्राइवरों को उपलब्ध सुरक्षा प्लान समझाएँ।",
        en: "Help drivers understand available protection plans.",
      }),
    },
    {
      icon: Headset,
      title: getText({
        hinglish: "Wahano Support",
        hi: "वाहनो सहायता",
        en: "Wahano Support",
      }),
      description: getText({
        hinglish: "Questions ke liye Wahano team se connect karein.",
        hi: "सवालों के लिए वाहनो टीम से संपर्क करें।",
        en: "Connect with the Wahano team for questions.",
      }),
    },
  ];

  return (
    <div
      className="min-h-screen bg-[#f8fbf9] text-slate-950"
      style={{ colorScheme: "light" }}
    >
      <SafarSurakshaHeader />

      <main className="mx-auto max-w-6xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-7 sm:px-6 sm:pt-12 lg:px-8 lg:pb-20">
        <div className="mx-auto max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-sm font-black uppercase tracking-[0.08em] text-emerald-700">
            <BadgeCheck className="h-4 w-4" />
            {getText({
              hinglish: "Wahano Agent",
              hi: "वाहनो एजेंट",
              en: "Wahano Agent",
            })}
          </div>

          <h1 className="mt-4 text-[2rem] font-black leading-[1.08] tracking-[-0.04em] sm:text-4xl">
            {getText({
              hinglish: "Wahano Agent Banein",
              hi: "वाहनो एजेंट बनें",
              en: "Become a Wahano Agent",
            })}
          </h1>
          <AgentRequestForm />
          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            {getText({
              hinglish:
                "Driver protection plans ke saath kaam karne ke liye Wahano team se connect karein.",
              hi: "ड्राइवर सुरक्षा प्लान के साथ काम करने के लिए वाहनो टीम से संपर्क करें।",
              en: "Connect with the Wahano team to work with driver protection plans.",
            })}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.title}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-col sm:p-5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Icon className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-base font-black text-slate-950">
                      {step.title}
                    </h2>

                    <p className="mt-1 text-sm leading-5 text-slate-600">
                      {step.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-6 rounded-[24px] bg-emerald-700 p-5 text-white shadow-lg shadow-emerald-900/10 sm:p-7">
            <p className="text-lg font-black leading-6">
              {getText({
                hinglish: "Agent banna chahte hain?",
                hi: "एजेंट बनना चाहते हैं?",
                en: "Interested in becoming an agent?",
              })}
            </p>

            <p className="mt-2 text-sm leading-6 text-emerald-50">
              {getText({
                hinglish:
                  "Apna naam aur mobile number share karein. Wahano team aapse baat karegi.",
                hi: "अपना नाम और मोबाइल नंबर साझा करें। वाहनो टीम आपसे बात करेगी।",
                en: "Share your name and mobile number. The Wahano team will contact you.",
              })}
            </p>

            <a
              href="/#callback-request"
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-black text-emerald-700 transition hover:bg-emerald-50 sm:w-auto"
            >
              {getText({
                hinglish: "Callback Request Karein",
                hi: "कॉल बैक का अनुरोध करें",
                en: "Request a Callback",
              })}
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </main>

      <SafarSurakshaBottomNav />
    </div>
  );
}
