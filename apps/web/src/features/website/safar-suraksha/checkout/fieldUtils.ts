export const inputWrapperClass =
  "flex items-center gap-3 rounded-xl border bg-slate-50 px-4 transition-all duration-300 focus-within:bg-white focus-within:ring-4";

export const inputClass =
  "h-12 w-full min-w-0 bg-transparent text-base text-slate-950 outline-none placeholder:text-slate-400 disabled:opacity-60";

export const wrapperTone = (hasError: boolean) =>
  hasError
    ? "border-red-400 focus-within:border-red-500 focus-within:ring-red-100"
    : "border-slate-200 focus-within:border-emerald-500 focus-within:ring-emerald-100";

export const primaryButtonClass =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-base font-black text-white shadow-lg shadow-emerald-600/20 transition-all duration-300 hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto";

export const secondaryButtonClass =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-base font-black text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto";

export const formatRupees = (amount: number): string =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
