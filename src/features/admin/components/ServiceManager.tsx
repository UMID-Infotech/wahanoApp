import { useState } from "react";
import { saveService, type Service } from "@/shared/api/serviceMaster";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
const blank: Service = {
  _id: "",
  name: "",
  slug: "",
  code: "",
  description: "",
  icon: "",
  image: "",
  displayOrder: 0,
  isActive: false,
};
export function ServiceManager({
  services,
  onSave,
}: {
  services: Service[];
  onSave: (item: Service) => void;
}) {
  const [item, set] = useState(blank);
  const [busy, lock] = useState(false);
  const [message, notice] = useState("");
  return (
    <details className="rounded-xl border p-4">
      <summary className="cursor-pointer font-semibold">
        Manage services
      </summary>
      <p className="my-3 text-sm text-muted-foreground">
        Inactive services keep their FAQs hidden. The service code stays fixed
        after creation.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          lock(true);
          notice("");
          try {
            const result = await saveService(item);
            onSave(result);
            set(result);
            notice("Service saved.");
          } catch (err) {
            notice(err instanceof Error ? err.message : "Save failed.");
          } finally {
            lock(false);
          }
        }}
      >
        <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            Service to edit
            <select
              className="h-10 rounded-md border bg-background px-3"
              value={item._id}
              onChange={(e) => {
                notice("");
                set(services.find((s) => s._id === e.target.value) ?? blank);
              }}
            >
              <option value="">+ New service</option>
              {services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          {(
            ["name", "code", "slug", "description", "icon", "image"] as const
          ).map((k) => (
            <label className="grid gap-1 text-sm capitalize" key={k}>
              {k}
              <Input
                required={["name", "code", "slug"].includes(k)}
                disabled={k === "code" && !!item._id}
                value={item[k]}
                placeholder={
                  k === "code"
                    ? "SERVICE_CODE"
                    : k === "slug"
                      ? "service-slug"
                      : ""
                }
                onChange={(e) =>
                  set({
                    ...item,
                    [k]:
                      k === "code"
                        ? e.target.value.toUpperCase()
                        : e.target.value,
                  })
                }
              />
            </label>
          ))}
          <label className="grid gap-1 text-sm">
            Display order
            <Input
              required
              type="number"
              min="0"
              value={item.displayOrder}
              onChange={(e) =>
                set({ ...item, displayOrder: Number(e.target.value) })
              }
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={item.isActive}
              onChange={(e) => set({ ...item, isActive: e.target.checked })}
            />
            Active service
          </label>
          <Button type="submit">
            {item._id ? "Save service" : "Create service"}
          </Button>
        </fieldset>
        <p role="status" className="mt-2 text-sm">
          {message}
        </p>
      </form>
    </details>
  );
}
