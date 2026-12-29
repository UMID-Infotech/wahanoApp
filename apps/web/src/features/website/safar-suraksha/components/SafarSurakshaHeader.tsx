import { useCompany } from "@/shared/api/companySettings";
import { Link } from "@tanstack/react-router";
import headerData from "@/features/website/safar-suraksha/data/home/header.json";
import siteData from "@/features/website/safar-suraksha/data/common/site.json";
import { LanguageSwitcher } from "@/features/website/safar-suraksha/components/LanguageSwitcher";
import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";

export function SafarSurakshaHeader() {
  const company = useCompany();
  const { getText } = useSafarSurakshaText();

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-copy-200/80 bg-paper/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        {/* Brand logo: mobile and desktop. Clicking it goes to the home page ("/") */}
        <Link
          to="/"
          className="flex min-w-0 shrink-0 items-center"
          aria-label={(company?.brandName ?? "WAHANO") + " home"}
        >
          <img
            src={company?.logoUrl || "/images/wahano-logo.jpeg"}
            alt={company?.brandName ?? "WAHANO"}
            width={600}
            height={196}
            className={
              "h-9 w-auto object-contain sm:h-10 lg:h-12 " +
              (company?.logoUrl ? "rounded bg-brand-950 px-2" : "")
            }
          />
        </Link>

        {/* Desktop navigation */}
        <nav
          className="hidden items-center gap-4 lg:flex xl:gap-7"
          aria-label="Wahano Safar Suraksha navigation"
        >
          {headerData.navigation.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => scrollToSection(item.sectionId)}
              className="whitespace-nowrap text-sm font-semibold text-copy-600 transition hover:text-brand-600"
            >
              {getText(item.label)}
            </button>
          ))}

          <a
            href={siteData.routes.agentLogin}
            className="whitespace-nowrap text-sm font-semibold text-copy-700 transition hover:text-brand-600"
          >
            {getText(headerData.login.label)}
          </a>

          <LanguageSwitcher />
        </nav>

        {/* Mobile: navigation will be in the bottom bar */}
        <div className="flex shrink-0 items-center lg:hidden">
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
