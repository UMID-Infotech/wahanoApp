import type { Service } from "@/shared/api/serviceMaster";
export function ServiceSelect({
  services,
  value,
  onChange,
  all = false,
  disabled = false,
}: {
  services: Service[];
  value: string;
  onChange: (value: string) => void;
  all?: boolean;
  disabled?: boolean;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      Service
      <select
        className="h-10 max-w-full rounded-md border bg-background px-3"
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {all && <option value="*">All services</option>}
        <option value="">General</option>
        {services.map((s) => (
          <option key={s._id} value={s._id}>
            {s.name}
            {s.isActive ? "" : " (inactive)"}
          </option>
        ))}
      </select>
    </label>
  );
}
