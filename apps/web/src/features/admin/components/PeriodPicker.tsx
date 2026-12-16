import { CalendarDays } from "lucide-react";
import { periods, rangeFor, dayIST, type Period } from "../period";
export function PeriodPicker({
  value,
  onChange,
  allowFuture = false,
}: {
  allowFuture?: boolean;
  value: Period;
  onChange: (range: Period) => void;
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
      <label className="inline-flex h-10 items-center gap-2 rounded-lg border bg-surface px-3 font-medium shadow-sm">
        <CalendarDays className="size-4 text-primary" />
        <select
          aria-label="Sales period"
          className="bg-transparent"
          value={value.mode}
          onChange={(e) => onChange(rangeFor(e.target.value))}
        >
          {Object.entries(periods).map(([id, text]) => (
            <option key={id} value={id}>
              {text}
            </option>
          ))}
        </select>
      </label>
      {value.mode === "custom" &&
        (["from", "to"] as const).map((k) => (
          <label key={k} className="flex items-center gap-1 text-xs capitalize">
            {k}
            <input
              className="h-10 min-w-0 rounded-lg border bg-surface px-2"
              type="date"
              value={value[k]}
              max={
                k === "from"
                  ? value.to
                  : allowFuture
                    ? undefined
                    : dayIST(Date.now())
              }
              min={k === "to" ? value.from : undefined}
              onChange={(e) => {
                if (e.target.validity.valid && e.target.value)
                  onChange({ ...value, [k]: e.target.value });
              }}
            />
          </label>
        ))}
    </div>
  );
}
