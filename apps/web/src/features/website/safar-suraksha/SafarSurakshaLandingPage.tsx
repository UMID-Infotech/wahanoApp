import { HomepageServices } from "../HomepageServices";
import { useEffect } from "react";
import { SafarSurakshaHeader } from "@/features/website/safar-suraksha/components/SafarSurakshaHeader";
import { SafarSurakshaBottomNav } from "@/features/website/safar-suraksha/components/SafarSurakshaBottomNav";
import { SafarSurakshaFooter } from "@/features/website/safar-suraksha/components/SafarSurakshaFooter";

import { AboutSection } from "@/features/website/safar-suraksha/sections/AboutSection";
import { QuickBenefitsSection } from "@/features/website/safar-suraksha/sections/QuickBenefitsSection";
import { SafarSurakshaPlansSection } from "@/features/website/safar-suraksha/sections/SafarSurakshaPlansSection";
import { EducationSection } from "@/features/website/safar-suraksha/sections/EducationSection";
import { SafarSurakshaFaqSection } from "@/features/website/safar-suraksha/sections/SafarSurakshaFaqSection";
import { CallbackRequestSection } from "@/features/website/safar-suraksha/sections/CallbackRequestSection";

export function SafarSurakshaLandingPage({
  homepage = false,
}: {
  homepage?: boolean;
}) {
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
      className="min-h-screen bg-paper text-ink"
      style={{ colorScheme: "light" }}
    >
      <SafarSurakshaHeader />

      <main className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        {homepage ? (
          <div id="wahano-safar-suraksha-plans" className="scroll-mt-24">
            <HomepageServices />
          </div>
        ) : (
          <SafarSurakshaPlansSection />
        )}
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
