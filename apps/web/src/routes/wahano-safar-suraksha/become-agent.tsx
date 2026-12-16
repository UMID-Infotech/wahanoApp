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
        hinglish: "Franchise Registration",
        hi: "फ्रेंचाइज़ी रजिस्ट्रेशन",
        en: "Franchise Registration",
      }),
      description: getText({
        hinglish: "Apni details share karke franchise process start karein.",
        hi: "अपनी जानकारी साझा करके फ्रेंचाइज़ी प्रक्रिया शुरू करें।",
        en: "Share your details to start the franchise process.",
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
      className="min-h-screen bg-section text-ink"
      style={{ colorScheme: "light" }}
    >
      <SafarSurakshaHeader />

      <main className="mx-auto max-w-6xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-7 sm:px-6 sm:pt-12 lg:px-8 lg:pb-20">
        <div className="mx-auto max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-2 text-sm font-black uppercase tracking-[0.08em] text-brand-700">
            <BadgeCheck className="h-4 w-4" />
            {getText({
              hinglish: "Wahano Franchise",
              hi: "वाहनो फ्रेंचाइज़ी",
              en: "Wahano Franchise",
            })}
          </div>

          <h1 className="mt-4 text-[2rem] font-black leading-[1.08] tracking-[-0.04em] sm:text-4xl">
            {getText({
              hinglish: "Wahano Franchise Banein",
              hi: "वाहनो फ्रेंचाइज़ी बनें",
              en: "Become a Wahano Franchise",
            })}
          </h1>
          <AgentRequestForm />
          <p className="mt-3 text-sm leading-6 text-copy-600 sm:text-base sm:leading-7">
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
                  className="flex items-start gap-3 rounded-2xl border border-copy-200 bg-paper p-4 shadow-sm sm:flex-col sm:p-5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-base font-black text-ink">
                      {step.title}
                    </h2>

                    <p className="mt-1 text-sm leading-5 text-copy-600">
                      {step.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-6 rounded-[24px] bg-brand-700 p-5 text-paper shadow-lg shadow-brand-900/10 sm:p-7">
            <p className="text-lg font-black leading-6">
              {getText({
                hinglish: "Franchise banna chahte hain?",
                hi: "फ्रेंचाइज़ी बनना चाहते हैं?",
                en: "Interested in becoming a franchise?",
              })}
            </p>

            <p className="mt-2 text-sm leading-6 text-brand-50">
              {getText({
                hinglish:
                  "Apna naam aur mobile number share karein. Wahano team aapse baat karegi.",
                hi: "अपना नाम और मोबाइल नंबर साझा करें। वाहनो टीम आपसे बात करेगी।",
                en: "Share your name and mobile number. The Wahano team will contact you.",
              })}
            </p>

            <a
              href="/#callback-request"
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-paper px-5 text-sm font-black text-brand-700 transition hover:bg-brand-50 sm:w-auto"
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
