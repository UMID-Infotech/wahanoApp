// wahano-insurance/src/insurance/components/InsuranceBottomNav.tsx
import {
  BookOpen,
  House,
  ShieldCheck,
  UserRound,
  UserRoundPlus,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useInsuranceText } from "@/insurance/i18n/useInsuranceText";

type Tab = "home" | "learning" | "plan" | "agent" | "profile";
type SectionTab = "home" | "learning" | "plan";

type NavItem = {
  tab: Tab;
  icon: LucideIcon;
  label: {
    hinglish: string;
    hi: string;
    en: string;
  };
  sectionId?: string;
  href?: string;
};

// The insurance home page is shown at "/" (internal route "/wahano-safar-suraksha").
const homePaths = ["/", "/wahano-safar-suraksha"];
const agentPath = "/wahano-safar-suraksha/become-agent";
const profilePath = "/wahano-safar-suraksha/profile";

const sectionTargets: { tab: SectionTab; id: string }[] = [
  { tab: "plan", id: "wahano-safar-suraksha-plans" },
  { tab: "learning", id: "wahano-safar-suraksha-education" },
  { tab: "home", id: "wahano-safar-suraksha-home" },
];

const items: NavItem[] = [
  {
    tab: "home",
    icon: House,
    label: {
      hinglish: "Home",
      hi: "होम",
      en: "Home",
    },
    sectionId: "wahano-safar-suraksha-home",
  },
  {
    tab: "learning",
    icon: BookOpen,
    label: {
      hinglish: "Learning",
      hi: "सीखें",
      en: "Learning",
    },
    sectionId: "wahano-safar-suraksha-education",
  },
  {
    tab: "plan",
    icon: ShieldCheck,
    label: {
      hinglish: "Plan",
      hi: "प्लान",
      en: "Plan",
    },
    sectionId: "wahano-safar-suraksha-plans",
  },
  {
    tab: "agent",
    icon: UserRoundPlus,
    label: {
      hinglish: "Agent",
      hi: "एजेंट",
      en: "Agent",
    },
    href: agentPath,
  },
  {
    tab: "profile",
    icon: UserRound,
    label: {
      hinglish: "Profile",
      hi: "प्रोफ़ाइल",
      en: "Profile",
    },
    href: profilePath,
  },
];

function normalizePath(path: string) {
  return path.replace(/\/+$/, "") || "/";
}

export function InsuranceBottomNav() {
  const { getText } = useInsuranceText();
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const pendingTab = useRef<SectionTab | null>(null);

  useEffect(() => {
    const currentPath = normalizePath(window.location.pathname);

    if (currentPath === agentPath) {
      setActiveTab("agent");
      return;
    }

    if (currentPath === profilePath) {
      setActiveTab("profile");
      return;
    }

    if (!homePaths.includes(currentPath)) {
      // Plan pages (/<slug>, /<slug>/apply) and other inner pages
      setActiveTab("plan");
      return;
    }

    let frame = 0;

    const updateActiveTab = () => {
      if (pendingTab.current) {
        const target = sectionTargets.find(
          (item) => item.tab === pendingTab.current,
        );

        const targetTop = target
          ? document
              .getElementById(target.id)
              ?.getBoundingClientRect().top
          : undefined;

        if (
          targetTop !== undefined &&
          targetTop >= 0 &&
          targetTop <= 160
        ) {
          pendingTab.current = null;
        } else {
          return;
        }
      }

      let current: SectionTab = "home";

      for (const target of sectionTargets) {
        const section = document.getElementById(target.id);

        if (section && section.getBoundingClientRect().top <= 160) {
          current = target.tab;
        }
      }

      setActiveTab(current);
    };

    const handleScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateActiveTab);
    };

    const cancelPendingTab = () => {
      pendingTab.current = null;
    };

    updateActiveTab();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });
    window.addEventListener("resize", handleScroll);
    window.addEventListener("wheel", cancelPendingTab, {
      passive: true,
    });
    window.addEventListener("touchstart", cancelPendingTab, {
      passive: true,
    });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      window.removeEventListener("wheel", cancelPendingTab);
      window.removeEventListener("touchstart", cancelPendingTab);
    };
  }, []);

  const goToSection = (
    tab: SectionTab,
    sectionId: string,
  ) => {
    const section = document.getElementById(sectionId);

    if (!section) {
      window.location.assign(`/#${sectionId}`);
      return;
    }

    pendingTab.current = tab;
    setActiveTab(tab);

    section.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const renderTabContent = (item: NavItem) => {
    const active = activeTab === item.tab;
    const Icon = item.icon;

    return (
      <>
        <span
          className={`absolute left-1/2 flex -translate-x-1/2 items-center justify-center transition-all duration-300 ${
            active
              ? "-top-4 h-14 w-14 rounded-full border-4 border-white bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-[0_8px_18px_rgba(0,150,100,0.28)]"
              : "top-1 h-10 w-10 rounded-full text-slate-500"
          }`}
        >
          <Icon
            className="h-6 w-6"
            strokeWidth={active ? 2.3 : 2}
          />
        </span>

        <span
          className={`absolute inset-x-0 bottom-2 truncate text-center text-xs font-bold transition-colors duration-300 ${
            active ? "text-emerald-700" : "text-slate-500"
          }`}
        >
          {getText(item.label)}
        </span>
      </>
    );
  };

  const tabClass =
    "relative block h-[72px] min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500";

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-[60] rounded-t-[24px] border-t border-slate-200 bg-white/95 shadow-[0_-8px_28px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:hidden"
      style={{
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
      aria-label="Mobile Wahano Safar Suraksha navigation"
    >
      <div className="mx-auto grid h-[72px] max-w-xl grid-cols-5 gap-0.5 px-2">
        {items.map((item) => {
          const active = activeTab === item.tab;

          if (item.sectionId) {
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() =>
                  goToSection(
                    item.tab as SectionTab,
                    item.sectionId!,
                  )
                }
                className={tabClass}
                aria-current={
                  active ? "location" : undefined
                }
                aria-label={getText(item.label)}
              >
                {renderTabContent(item)}
              </button>
            );
          }

          return (
            <a
              key={item.tab}
              href={item.href}
              className={tabClass}
              aria-current={active ? "page" : undefined}
              aria-label={getText(item.label)}
            >
              {renderTabContent(item)}
            </a>
          );
        })}
      </div>
    </nav>
  );
}