import { useEffect, useRef, useState } from "react";

import { useAbout } from "@/shared/hooks/useAbout";
import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";

const statColours = [
  {
    card: "border-danger-200 bg-danger-50 hover:border-danger-300",
    value: "text-danger-600",
  },
  {
    card: "border-review-200 bg-review-50 hover:border-review-300",
    value: "text-review-600",
  },
  {
    card: "border-info-200 bg-info-50 hover:border-info-300",
    value: "text-info-600",
  },
  {
    card: "border-highlight-200 bg-highlight-50 hover:border-highlight-300",
    value: "text-highlight-600",
  },
] as const;

export function AboutSection() {
  const { getText } = useSafarSurakshaText();

  // Content comes from the database (added / edited in /admin/about). While it loads, a
  // placeholder is shown; if nothing is saved yet or the request fails, the content is hidden.
  const { about, isLoading } = useAbout();
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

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
        rootMargin: "0px 0px -40px 0px",
      },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [isLoading, Boolean(about)]);

  const scrollToPlans = () => {
    if (!about) return;
    document
      .getElementById(
        about.cta.targetSection.replace(
          /^(?:insurance|safar-suraksha)-/,
          "wahano-safar-suraksha-",
        ),
      )
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  // Same <section> (and ref) as the real content, so nothing is remounted when the data arrives
  if (isLoading) {
    return (
      <section
        ref={sectionRef}
        id="wahano-safar-suraksha-about"
        aria-busy="true"
        className="scroll-mt-16 bg-section py-6 sm:py-12 lg:scroll-mt-24 lg:pt-8 lg:pb-24"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-5 px-4 sm:gap-8 sm:px-6 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:px-8">
          <div aria-hidden="true" className="space-y-4">
            <div className="h-4 w-40 animate-pulse rounded bg-copy-200" />
            <div className="h-10 w-full max-w-xl animate-pulse rounded-lg bg-copy-200" />
            <div className="hidden space-y-3 lg:block">
              <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-copy-200" />
              <div className="h-4 w-5/6 max-w-2xl animate-pulse rounded bg-copy-200" />
              <div className="h-4 w-2/3 max-w-2xl animate-pulse rounded bg-copy-200" />
            </div>
          </div>

          <div
            aria-hidden="true"
            className="rounded-[22px] border border-copy-200/80 bg-paper p-2.5 shadow-lg shadow-copy-200/40 sm:rounded-[28px] sm:p-7 lg:p-8"
          >
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-20 animate-pulse rounded-xl bg-copy-100 sm:h-24 sm:rounded-2xl"
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!about) return null;
  return (
    <section
      ref={sectionRef}
      id="wahano-safar-suraksha-about"
      className="scroll-mt-16 bg-section py-6 sm:py-12 lg:scroll-mt-24 lg:pt-8 lg:pb-24"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-5 px-4 sm:gap-8 sm:px-6 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:px-8">
        <div
          className={`transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0 lg:translate-y-0 lg:-translate-x-8"
          }`}
        >
          <div className="text-sm font-black uppercase tracking-[0.12em] text-brand-600 lg:text-xs lg:tracking-[0.18em]">
            {getText(about.eyebrow)}
          </div>

          <h2 className="mt-2 max-w-2xl text-[1.65rem] font-black leading-[1.12] tracking-[-0.035em] text-ink sm:mt-4 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
            {getText(about.title)}
          </h2>

          <div className="mt-6 hidden space-y-4 lg:block">
            {about.description.map((paragraph, index) => (
              <p
                key={index}
                className="max-w-2xl text-base leading-7 text-copy-600"
              >
                {getText(paragraph)}
              </p>
            ))}
          </div>

          <button
            type="button"
            onClick={scrollToPlans}
            className="group mt-7 hidden items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-800 lg:inline-flex"
          >
            {getText(about.cta.label)}

            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </button>
        </div>

        <div
          className={`transition-all delay-150 duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0 lg:translate-y-0 lg:translate-x-8"
          }`}
        >
          <div className="rounded-[22px] border border-copy-200/80 bg-paper p-2.5 shadow-lg shadow-copy-200/40 sm:rounded-[28px] sm:p-7 lg:p-8">
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              {about.stats.map((stat, index) => {
                const colours =
                  statColours[index % statColours.length] ?? statColours[0];

                return (
                  <div
                    key={index}
                    className={`min-w-0 rounded-xl border p-2.5 transition-all duration-500 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none sm:rounded-2xl sm:p-4 lg:hover:-translate-y-1 ${
                      colours.card
                    } ${
                      isVisible
                        ? "translate-y-0 opacity-100"
                        : "translate-y-4 opacity-0"
                    }`}
                    style={{
                      transitionDelay: `${250 + index * 90}ms`,
                    }}
                  >
                    <div
                      className={`break-words text-2xl font-black leading-tight ${colours.value}`}
                    >
                      {stat.value}
                    </div>

                    <p className="mt-1 text-sm leading-5 text-copy-700 lg:text-xs">
                      {getText(stat.label)}
                    </p>
                  </div>
                );
              })}
            </div>

            <div
              className={`mt-4 hidden items-start gap-2.5 rounded-2xl bg-brand-600 p-5 text-paper shadow-sm transition-all delay-500 duration-700 lg:block ${
                isVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-5 opacity-0"
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-paper/15 text-xl font-black">
                ✓
              </div>

              <p className="mt-3 text-sm font-bold leading-6">
                {getText(about.quote)}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={scrollToPlans}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-paper px-4 text-base font-bold text-brand-700 transition hover:bg-brand-50 lg:hidden"
        >
          {getText(about.cta.label)}
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
