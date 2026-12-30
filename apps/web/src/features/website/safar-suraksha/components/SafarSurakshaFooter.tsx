import { useWebsiteSections } from "@/shared/hooks/useAbout";
import { useCompany } from "@/shared/api/companySettings";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Mail,
  Phone,
  PhoneCall,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

import { useEffect, useRef, useState } from "react";

import footerData from "@/features/website/safar-suraksha/data/home/footer.json";
import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";

export function SafarSurakshaFooter() {
  const company = useCompany();
  const sections = useWebsiteSections();
  const brand = company?.brandName ?? "WAHANO";
  const { getText } = useSafarSurakshaText();

  const footerRef = useRef<HTMLElement>(null);

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const footer = footerRef.current;

    if (!footer) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.1,
      },
    );

    observer.observe(footer);

    return () => {
      observer.disconnect();
    };
  }, []);

  const scrollToSection = (href: string) => {
    if (!href.startsWith("#")) {
      return;
    }

    const element = document.querySelector(href);

    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const currentYear = new Date().getFullYear();

  const copyright = getText(footerData.copyright)
    .replace("{year}", String(currentYear))
    .replace(/Wahano/gi, brand);

  return (
    <footer ref={footerRef} className="overflow-hidden bg-footer text-paper">
      {/* =================================
          MAIN FOOTER
      ================================= */}

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_0.7fr_0.7fr_1fr] lg:gap-12">
          {/* =============================
              BRAND
          ============================= */}

          <div
            className={`
              transition-all
              duration-700
              ease-out

              ${isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
            `}
          >
            <div className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-paper shadow-lg shadow-brand-950/30">
                <ShieldCheck className="h-5 w-5" />
              </div>

              <div>
                <div className="text-lg font-black tracking-[-0.025em] text-brand-highlight">
                  {brand}
                </div>

                <div className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-200">
                  {getText(footerData.brand.name).replace(/Wahano/gi, brand)}
                </div>
              </div>
            </div>

            <p className="mt-5 max-w-sm text-sm leading-7 text-brand-200">
              {getText(sections?.footerDescription)}
            </p>

            {/* =============================
                COMPANY DETAILS
            ============================= */}

            <div className="mt-5 space-y-2.5 text-sm text-brand-200">
              <p className="font-bold text-paper">
                {company?.companyName ?? brand}
              </p>

              {company && (
                <>
                  <a
                    href={`mailto:${company.supportEmail}`}
                    className="flex items-center gap-2 transition-colors duration-300 hover:text-brand-highlight"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-brand-400" />
                    {company.supportEmail}
                  </a>

                  <a
                    href={`tel:${company.callingNumber}`}
                    className="flex items-center gap-2 transition-colors duration-300 hover:text-brand-highlight"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-brand-400" />
                    {company.callingNumber}
                  </a>

                  <a
                    href={
                      "https://wa.me/" +
                      company.whatsappNumber.replace(/\D/g, "")
                    }
                    className="flex items-center gap-2 hover:text-brand-highlight"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 text-brand-400" />
                    WhatsApp: {company.whatsappNumber}
                  </a>
                  <p>{company.address}</p>
                  {company.cin && (
                    <p className="text-xs font-semibold tracking-wide text-brand-highlight">
                      CIN - {company.cin}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* =============================
              LINK COLUMNS
          ============================= */}

          {footerData.columns.map((column, columnIndex) => (
            <div
              key={column.id}
              className={`
                  transition-all
                  duration-700
                  ease-out

                  ${isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
                `}
              style={{
                transitionDelay: `${120 + columnIndex * 100}ms`,
              }}
            >
              <h3 className="text-xs font-black uppercase tracking-[0.16em] text-paper">
                {getText(column.title)}
              </h3>

              <div className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <button
                    key={link.href}
                    type="button"
                    onClick={() => scrollToSection(link.href)}
                    className="group flex items-center gap-1.5 text-left text-sm text-brand-200 transition-colors duration-300 hover:text-brand-highlight"
                  >
                    {getText(link.label)}

                    <ArrowUpRight className="h-3 w-3 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* =============================
              CALLBACK CARD
          ============================= */}

          <div
            className={`
              transition-all
              duration-700
              delay-300
              ease-out

              ${isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
            `}
          >
            <div className="rounded-[22px] border border-paper/10 bg-paper/[0.05] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/15 text-brand-highlight">
                <PhoneCall className="h-5 w-5" />
              </div>

              <h3 className="mt-4 text-sm font-black leading-6 text-paper">
                {getText(footerData.callback.title)}
              </h3>

              <p className="mt-2 text-xs leading-5 text-brand-200">
                {getText(footerData.callback.description)}
              </p>

              <button
                type="button"
                onClick={() => scrollToSection(footerData.callback.href)}
                className="mt-5 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand-highlight px-4 text-xs font-black text-brand transition-all duration-300 hover:-translate-y-0.5 hover:bg-paper"
              >
                <PhoneCall className="h-3.5 w-3.5" />

                {getText(footerData.callback.button)}
              </button>
            </div>
          </div>
        </div>

        {/* =================================
            DISCLAIMER
        ================================= */}

        <div
          className={`
            mt-12
            rounded-2xl
            border
            border-paper/10
            bg-paper/[0.03]
            px-5
            py-4

            transition-all
            duration-700
            delay-400
            ease-out

            ${isVisible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}
          `}
        >
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />

            <p className="text-[10px] leading-5 text-brand-highlight sm:text-xs sm:leading-6">
              {getText(footerData.disclaimer)}
            </p>
          </div>
        </div>
      </div>

      {/* =================================
    COPYRIGHT + DEVELOPMENT CREDIT
================================= */}

      <div className="border-t border-paper/10 bg-overlay/20">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          {/* LEFT SIDE */}
          <div className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
            {/* COPYRIGHT */}
            <p className="text-xs font-semibold text-brand-200">{copyright}</p>

            <Link
              to="/privacy-policy"
              className="inline-flex min-h-11 w-fit items-center text-xs font-semibold text-copy-300 underline underline-offset-4 hover:text-paper"
            >
              {getText({
                hinglish: "Privacy Policy",
                hi: "गोपनीयता नीति",
                en: "Privacy Policy",
              })}
            </Link>

            {/* SEPARATOR */}
            <span className="hidden text-xs text-copy-700 sm:inline">•</span>

            {/* DEVELOPMENT CREDIT */}
            <p className="text-xs font-semibold text-brand-200">
              {getText(footerData.developerCredit.prefix)}{" "}
              <a
                href={footerData.developerCredit.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-black text-brand-highlight transition-colors duration-300 hover:text-paper"
              >
                {footerData.developerCredit.name}
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
