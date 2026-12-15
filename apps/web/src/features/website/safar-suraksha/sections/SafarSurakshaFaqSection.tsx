//apps/web/src/features/website/safar-suraksha/sections/SafarSurakshaFaqSection.tsx
import { CircleHelp, Minus, Plus, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import faqData from "@/features/website/safar-suraksha/data/home/faq.json";
import {
  useSafarSurakshaText,
  type LocalizedText,
} from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";
import { getFaqs } from "@/shared/api/faqService";

// One FAQ as the section needs it. Same shape as the items of faq.json and of the database.
interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

const faqColours = [
  {
    background: "bg-red-50",
    border: "border-red-200 hover:border-red-300",
    active: "border-red-300 shadow-red-100/50",
    badge: "bg-red-600",
    toggle: "bg-red-100 text-red-700",
    heading: "text-red-700",
    divider: "border-red-100",
    focus: "focus-visible:ring-red-300",
  },
  {
    background: "bg-purple-50",
    border: "border-purple-200 hover:border-purple-300",
    active: "border-purple-300 shadow-purple-100/50",
    badge: "bg-purple-600",
    toggle: "bg-purple-100 text-purple-700",
    heading: "text-purple-700",
    divider: "border-purple-100",
    focus: "focus-visible:ring-purple-300",
  },
  {
    background: "bg-blue-50",
    border: "border-blue-200 hover:border-blue-300",
    active: "border-blue-300 shadow-blue-100/50",
    badge: "bg-blue-600",
    toggle: "bg-blue-100 text-blue-700",
    heading: "text-blue-700",
    divider: "border-blue-100",
    focus: "focus-visible:ring-blue-300",
  },
  {
    background: "bg-orange-50",
    border: "border-orange-200 hover:border-orange-300",
    active: "border-orange-300 shadow-orange-100/50",
    badge: "bg-orange-500",
    toggle: "bg-orange-100 text-orange-700",
    heading: "text-orange-700",
    divider: "border-orange-100",
    focus: "focus-visible:ring-orange-300",
  },
] as const;

export function SafarSurakshaFaqSection() {
  const { getText } = useSafarSurakshaText();
  const sectionRef = useRef<HTMLElement>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  // FAQs come from the database (added / edited in /admin/faqs).
  // null = still loading. If the request fails, the old static FAQs of faq.json are shown
  // so the section is never broken.
  const [faqs, setFaqs] = useState<FaqItem[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    getFaqs("SAFAR_SURAKSHA")
      .then((items) => {
        if (!cancelled) setFaqs(items);
      })
      .catch(() => {
        if (!cancelled) setFaqs(faqData.faqs);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -60px 0px",
      },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const toggleFaq = (id: string) => {
    setOpenFaq((current) => (current === id ? null : id));
  };

  // Every FAQ was deleted in the admin panel -> nothing to show, so hide the whole section
  if (faqs !== null && faqs.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      id="wahano-safar-suraksha-faq"
      className="scroll-mt-16 overflow-hidden bg-white py-8 sm:scroll-mt-24 sm:py-20 lg:py-24"
    >
      <div className="mx-auto grid max-w-7xl gap-5 px-4 sm:gap-10 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 lg:px-8">
        <div
          className={`transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none lg:sticky lg:top-28 lg:self-start ${
            isVisible
              ? "translate-y-0 opacity-100 lg:translate-x-0"
              : "translate-y-4 opacity-0 lg:translate-y-0 lg:-translate-x-8"
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.12em] text-emerald-600 lg:text-xs lg:tracking-[0.18em]">
            <CircleHelp aria-hidden="true" className="h-4 w-4" />
            {getText(faqData.eyebrow)}
          </div>

          <h2 className="mt-2.5 max-w-xl text-[1.7rem] font-black leading-[1.12] tracking-[-0.035em] text-slate-950 sm:mt-4 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
            {getText(faqData.title)}
          </h2>

          <p className="mt-5 hidden max-w-xl text-base leading-7 text-slate-600 lg:block">
            {getText(faqData.description)}
          </p>

          <div
            className={`mt-8 hidden max-w-xl rounded-[24px] border border-blue-200 bg-blue-50 p-5 shadow-sm transition-all delay-200 duration-700 ease-out lg:block ${
              isVisible
                ? "translate-y-0 opacity-100"
                : "translate-y-5 opacity-0"
            }`}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
              <ShieldCheck
                aria-hidden="true"
                className="h-5 w-5"
                strokeWidth={2}
              />
            </div>

            <h3 className="mt-4 text-sm font-black leading-6 text-slate-950">
              {getText(faqData.infoCard.title)}
            </h3>

            <p className="mt-2 text-xs leading-6 text-slate-600">
              {getText(faqData.infoCard.description)}
            </p>
          </div>
        </div>

        <div
          className={`transition-all delay-100 duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 opacity-100 lg:translate-x-0"
              : "translate-y-4 opacity-0 lg:translate-y-0 lg:translate-x-8"
          }`}
        >
          <div className="space-y-2 sm:space-y-3">
            {faqs === null &&
              [0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  aria-hidden="true"
                  className="h-[60px] animate-pulse rounded-xl border border-slate-200 bg-slate-100 sm:h-[76px] sm:rounded-2xl"
                />
              ))}

            {(faqs ?? []).map((faq, index) => {
              const isOpen = openFaq === faq.id;
              const answerId = `safar-suraksha-faq-answer-${faq.id}`;
              const questionId = `safar-suraksha-faq-question-${faq.id}`;
              const colours =
                faqColours[index % faqColours.length] ?? faqColours[0];

              return (
                <article
                  key={faq.id}
                  className={`overflow-hidden rounded-xl border transition-all duration-300 motion-reduce:transition-none sm:rounded-2xl ${
                    colours.background
                  } ${
                    isOpen
                      ? `${colours.active} shadow-lg`
                      : `${colours.border} hover:shadow-sm`
                  }`}
                >
                  <h3>
                    <button
                      id={questionId}
                      type="button"
                      onClick={() => toggleFaq(faq.id)}
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset sm:gap-5 sm:rounded-2xl sm:px-6 sm:py-6 ${colours.focus}`}
                    >
                      <span className="flex min-w-0 items-start gap-2.5 sm:gap-3">
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-black text-white shadow-sm lg:text-[10px] ${colours.badge}`}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <span
                          className={`min-w-0 break-words pt-0.5 text-base font-black leading-5 transition-colors duration-300 sm:pt-1 sm:leading-6 lg:text-[15px] ${
                            isOpen ? colours.heading : "text-slate-950"
                          }`}
                        >
                          {getText(faq.question)}
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 sm:h-9 sm:w-9 ${
                          isOpen
                            ? `${colours.badge} text-white`
                            : colours.toggle
                        }`}
                      >
                        {isOpen ? (
                          <Minus className="h-4 w-4" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}
                      </span>
                    </button>
                  </h3>

                  <div
                    id={answerId}
                    role="region"
                    aria-labelledby={questionId}
                    hidden={!isOpen}
                    className={`border-t bg-white/60 px-4 pt-3 pb-4 sm:px-6 sm:pt-4 sm:pb-6 ${colours.divider}`}
                  >
                    <p className="text-sm leading-6 text-slate-600 sm:pl-11 sm:leading-7">
                      {getText(faq.answer)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
