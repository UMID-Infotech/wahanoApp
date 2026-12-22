export const inputWrapperClass =
  "flex items-center gap-3 rounded-xl border bg-copy-50 px-4 transition-all duration-300 focus-within:bg-paper focus-within:ring-4";

export const inputClass =
  "h-12 w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-copy-400 disabled:opacity-60";

export const wrapperTone = (hasError: boolean) =>
  hasError
    ? "border-danger-400 focus-within:border-danger-500 focus-within:ring-danger-100"
    : "border-copy-200 focus-within:border-brand-500 focus-within:ring-brand-100";

export const primaryButtonClass =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-base font-black text-paper shadow-lg shadow-brand-600/20 transition-all duration-300 hover:bg-brand-hover focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto";

export const secondaryButtonClass =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-copy-200 bg-paper px-5 text-base font-black text-copy-700 transition hover:bg-copy-50 focus:outline-none focus:ring-4 focus:ring-copy-100 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto";

export const formatRupees = (amount: number): string =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
