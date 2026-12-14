// wahano-insurance/src/insurance/get-insured/StepIndicator.tsx
//
// The numbered progress bar on top of the form (4 steps: details, review, checkout, documents).
import { Check } from "lucide-react";

export function StepIndicator({
  current,
  labels,
}: {
  current: number;
  labels: string[];
}) {
  return (
    <ol className="flex items-start" aria-label="Progress">
      {labels.map((label, index) => {
        const number = index + 1;
        const isDone = number < current;
        const isCurrent = number === current;

        return (
          <li
            key={label}
            aria-current={isCurrent ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center text-center"
          >
            {/* connecting line to the previous step */}
            {index > 0 && (
              <span
                aria-hidden="true"
                className={`absolute right-1/2 top-4 h-0.5 w-full ${
                  number <= current ? "bg-emerald-500" : "bg-slate-200"
                }`}
              />
            )}

            <span
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-black transition-colors ${
                isDone
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : isCurrent
                    ? "border-emerald-600 bg-white text-emerald-700"
                    : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              {isDone ? <Check className="h-4 w-4" /> : number}
            </span>

            <span
              className={`mt-2 px-1 text-[11px] font-bold leading-4 sm:text-xs ${
                isCurrent || isDone ? "text-slate-900" : "text-slate-400"
              }`}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
