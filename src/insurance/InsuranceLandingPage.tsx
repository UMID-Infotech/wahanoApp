import { useEffect } from "react";
// wahano-insurance/src/insurance/InsuranceLandingPage.tsx
import { InsuranceHeader } from "@/insurance/components/InsuranceHeader";
import { InsuranceBottomNav } from "@/insurance/components/InsuranceBottomNav";
import { InsuranceFooter } from "@/insurance/components/InsuranceFooter";

import { HeroSection } from "@/insurance/sections/HeroSection";
import { AboutSection } from "@/insurance/sections/AboutSection";
import { QuickBenefitsSection } from "@/insurance/sections/QuickBenefitsSection";
import { InsurancePlansSection } from "@/insurance/sections/InsurancePlansSection";
import { EducationSection } from "@/insurance/sections/EducationSection";
import { InsuranceFaqSection } from "@/insurance/sections/InsuranceFaqSection";
import { CallbackRequestSection } from "@/insurance/sections/CallbackRequestSection";

export function InsuranceLandingPage() {
  useEffect(() => {
    const { hash, pathname, search } = window.location;
    if (/^#insurance-(home|about|plans|education|faq)$/.test(hash)) {
      const nextHash = hash.replace("#insurance-", "#wahano-safar-suraksha-");
      window.history.replaceState(window.history.state, "", pathname + search + nextHash);
      document.getElementById(nextHash.slice(1))?.scrollIntoView();
    }
  }, []);

  return (
    <div
      className="min-h-screen bg-white text-slate-950"
      style={{ colorScheme: "light" }}
    >
      <InsuranceHeader />

      <main className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <InsurancePlansSection />
        <EducationSection />
        {/* <HeroSection /> */}
        <AboutSection />
        <QuickBenefitsSection />
        <InsuranceFaqSection />
        <CallbackRequestSection />
        <InsuranceFooter />
      </main>

      <InsuranceBottomNav />
    </div>
  );
}