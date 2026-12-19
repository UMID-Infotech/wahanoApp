import { useScope } from "@/features/admin/scope";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { getServices, type Service } from "@/shared/api/serviceMaster";
import type { Copy } from "@/shared/api/website";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { select } from "../accessFormat";
const card = "space-y-5 rounded-2xl border bg-card p-5 shadow-sm";
const label = "grid min-w-0 gap-2 text-sm font-medium";
const path = "/api/admin/";
const titles = {
  terms: "Terms & conditions",
};
type Page = keyof typeof titles;
function Services({
  items,
  value,
  change,
}: {
  items: Service[];
  value: string;
  change: (id: string) => void;
}) {
  return (
    <label className={label}>
      Service
      <select
        required
        value={value}
        className={select + " w-full min-w-0"}
        onChange={(e) => change(e.target.value)}
      >
        {items.map((s) => (
          <option value={s._id} key={s._id}>
            {s.name}
            {s.isActive ? "" : " · Inactive"}
          </option>
        ))}
      </select>
    </label>
  );
}
export function WebsiteEditor({ page }: { page: Page }) {
  const resource = "service-content";
  const query = useQuery({
    queryKey: ["edit", resource],
    queryFn: async () => {
      const [services, data] = await Promise.all([
        getServices(true),
        apiRequest<{ content?: Copy[] }>(path + resource),
      ]);
      return { ...data, services };
    },
  });
  const client = useQueryClient();
  const [id, choose] = useState(""),
    [locale, language] = useState("en");
  const [message, notice] = useState(""),
    [error, fail] = useState(""),
    [busy, lock] = useState(false);

  const scope = useScope();

  const services = (query.data?.services ?? []).filter(
      (s) => !scope.id || scope.id === s._id,
    ),
    service = id || services[0]?._id || "";
  const row = query.data?.content?.find(
    (c) => c.service === service && c.locale === locale,
  );
  function clear() {
    notice("");
    fail("");
  }
  async function save(url: string, method: "PUT", body?: unknown) {
    clear();
    lock(true);
    try {
      await apiRequest(path + url, { method, body });
      await query.refetch();
      void client.invalidateQueries({ queryKey: ["website-content"] });

      notice("Changes saved.");
    } catch (e) {
      fail(e instanceof Error ? e.message : "Unable to save.");
    } finally {
      lock(false);
    }
  }
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{titles[page]}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Edit the terms for the selected service and language.
          </p>
        </div>
      </div>
      {message && <p role="status">{message}</p>}
      {query.isPending ? (
        <p>Loading…</p>
      ) : query.error ? (
        <p role="alert">{query.error.message}</p>
      ) : !service ? (
        <p>Create a service first.</p>
      ) : (
        <form
          className={card}
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const read = (k: string) => String(data.get(k) ?? "").trim();

            void save("service-content/" + service, "PUT", {
              section: page,
              locale,
              terms: read("terms"),
            });
          }}
        >
          <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
            <Services
              value={service}
              items={services}
              change={(v) => {
                clear();
                choose(v);
              }}
            />
            <label className={label}>
              Language
              <select
                className={select}
                value={locale}
                onChange={(e) => {
                  clear();
                  language(e.target.value);
                }}
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="hinglish">Hinglish</option>
              </select>
            </label>
          </fieldset>
          <fieldset
            disabled={busy}
            className="grid gap-5 sm:grid-cols-2"
            key={page + service + locale}
          >
            <label className={label + " sm:col-span-2"}>
              Terms & conditions
              <Textarea
                name="terms"
                rows={14}
                maxLength={30000}
                defaultValue={row?.terms}
              />
            </label>
          </fieldset>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Missing translations use available service content.
            </p>
            <Button disabled={busy}>Save changes</Button>
          </div>
        </form>
      )}
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
