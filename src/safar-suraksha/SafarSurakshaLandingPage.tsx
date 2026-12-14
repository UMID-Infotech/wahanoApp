import { useEffect } from "react";
import { SafarSurakshaHeader } from "@/safar-suraksha/components/SafarSurakshaHeader";
import { SafarSurakshaBottomNav } from "@/safar-suraksha/components/SafarSurakshaBottomNav";
import { SafarSurakshaFooter } from "@/safar-suraksha/components/SafarSurakshaFooter";

import { AboutSection } from "@/safar-suraksha/sections/AboutSection";
import { QuickBenefitsSection } from "@/safar-suraksha/sections/QuickBenefitsSection";
import { SafarSurakshaPlansSection } from "@/safar-suraksha/sections/SafarSurakshaPlansSection";
import { EducationSection } from "@/safar-suraksha/sections/EducationSection";
import { SafarSurakshaFaqSection } from "@/safar-suraksha/sections/SafarSurakshaFaqSection";
import { CallbackRequestSection } from "@/safar-suraksha/sections/CallbackRequestSection";

export function SafarSurakshaLandingPage() {
  useEffect(() => {
    const { hash, pathname, search } = window.location;
    if (
      /^#(?:insurance|safar-suraksha)-(home|about|plans|education|faq)$/.test(
        hash,
      )
    ) {
      const nextHash = hash.replace(
        /^#(?:insurance|safar-suraksha)-/,
        "#wahano-safar-suraksha-",
      );
      window.history.replaceState(
        window.history.state,
        "",
        pathname + search + nextHash,
      );
      document.getElementById(nextHash.slice(1))?.scrollIntoView();
    }
  }, []);

  return (
    <div
      id="wahano-safar-suraksha-home"
      className="min-h-screen bg-white text-slate-950"
      style={{ colorScheme: "light" }}
    >
      <SafarSurakshaHeader />

      <main className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <SafarSurakshaPlansSection />
        <EducationSection />
        <AboutSection />
        <QuickBenefitsSection />
        <SafarSurakshaFaqSection />
        <CallbackRequestSection />
        <SafarSurakshaFooter />
      </main>

      <SafarSurakshaBottomNav />
    </div>
  );
}
