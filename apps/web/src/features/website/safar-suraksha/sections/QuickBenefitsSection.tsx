import {
  CheckCircle2,
  Clock8,
  Handshake,
  Headset,
  ShieldCheck,
} from "lucide-react";

import quickBenefitsData from "@/features/website/safar-suraksha/data/home/quick-benefits.json";
import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";

function getBenefitAppearance(type: string) {
  switch (type) {
    case "shield":
      return {
        Icon: Headset,
        card: "border-red-200 bg-red-50 hover:border-red-300",
        icon: "bg-red-600 shadow-red-600/20",
      };

    case "medical":
      return {
        Icon: Clock8,
        card: "border-purple-200 bg-purple-50 hover:border-purple-300",
        icon: "bg-purple-600 shadow-purple-600/20",
      };

    case "family":
      return {
        Icon: Handshake,
        card: "border-orange-200 bg-orange-50 hover:border-orange-300",
        icon: "bg-orange-500 shadow-orange-500/20",
      };

    case "digital":
      return {
        Icon: ShieldCheck,
        card: "border-blue-200 bg-blue-50 hover:border-blue-300",
        icon: "bg-blue-600 shadow-blue-600/20",
      };

    default:
      return {
        Icon: CheckCircle2,
        card: "border-blue-200 bg-blue-50 hover:border-blue-300",
        icon: "bg-blue-600 shadow-blue-600/20",
      };
  }
}

export function QuickBenefitsSection() {
  const { getText } = useSafarSurakshaText();

  return (
    <section className="bg-[#f8fbf9]">
      <div className="mx-auto max-w-7xl px-4 pt-0 pb-10 sm:px-6 sm:pt-8 sm:pb-12 lg:px-8 lg:pt-12 lg:pb-6">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {quickBenefitsData.items.map((item, index) => (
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
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-md sm:h-11 sm:w-11 ${appearance.icon}`}
      >
        <Icon
          aria-hidden="true"
          strokeWidth={2}
          className="h-5 w-5 sm:h-6 sm:w-6"
        />
      </div>

      <h3 className="mt-3 break-words text-[12px] font-black leading-4 text-slate-950 sm:mt-4 sm:text-sm sm:leading-5">
        {title}
      </h3>

      <p className="mt-1.5 hidden text-[11px] leading-[1.1rem] text-slate-600 sm:mt-2 sm:text-xs sm:leading-5 lg:block">
        {description}
      </p>
    </article>
  );
}
