import {
  CheckCircle2,
  Clock8,
  Handshake,
  Headset,
  ShieldCheck,
} from "lucide-react";

import { useWebsiteSections } from "@/shared/hooks/useAbout";
import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";

function getBenefitAppearance(type: string) {
  switch (type) {
    case "shield":
      return {
        Icon: Headset,
        card: "border-danger-200 bg-danger-50 hover:border-danger-300",
        icon: "bg-danger-600 shadow-danger-600/20",
      };

    case "medical":
      return {
        Icon: Clock8,
        card: "border-review-200 bg-review-50 hover:border-review-300",
        icon: "bg-review-600 shadow-review-600/20",
      };

    case "family":
      return {
        Icon: Handshake,
        card: "border-highlight-200 bg-highlight-50 hover:border-highlight-300",
        icon: "bg-highlight-500 shadow-highlight-500/20",
      };

    case "digital":
      return {
        Icon: ShieldCheck,
        card: "border-info-200 bg-info-50 hover:border-info-300",
        icon: "bg-info-600 shadow-info-600/20",
      };

    default:
      return {
        Icon: CheckCircle2,
        card: "border-info-200 bg-info-50 hover:border-info-300",
        icon: "bg-info-600 shadow-info-600/20",
      };
  }
}

export function QuickBenefitsSection() {
  const { getText } = useSafarSurakshaText();

  const sections = useWebsiteSections();
  if (!sections?.benefits.length) return null;
  return (
    <section className="bg-section">
      <div className="mx-auto max-w-7xl px-4 pt-0 pb-10 sm:px-6 sm:pt-8 sm:pb-12 lg:px-8 lg:pt-12 lg:pb-6">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {sections.benefits.map((item, index) => (
            <BenefitCard
              key={index}
              icon={item.icon}
              title={getText(item.title)}
              description={getText(item.description)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function BenefitCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  const appearance = getBenefitAppearance(icon);
  const Icon = appearance.Icon;

  return (
    <article
      className={`group flex h-full min-h-[105px] min-w-0 flex-col rounded-[18px] border p-3.5 shadow-sm transition duration-300 motion-reduce:transform-none motion-reduce:transition-none sm:rounded-2xl sm:p-5 lg:min-h-0 lg:hover:-translate-y-1 lg:hover:shadow-lg ${appearance.card}`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-paper shadow-md sm:h-11 sm:w-11 ${appearance.icon}`}
      >
        <Icon
          aria-hidden="true"
          strokeWidth={2}
          className="h-5 w-5 sm:h-6 sm:w-6"
        />
      </div>

      <h3 className="mt-3 break-words text-[12px] font-black leading-4 text-ink sm:mt-4 sm:text-sm sm:leading-5">
        {title}
      </h3>

      <p className="mt-1.5 hidden text-[11px] leading-[1.1rem] text-copy-600 sm:mt-2 sm:text-xs sm:leading-5 lg:block">
        {description}
      </p>
    </article>
  );
}
