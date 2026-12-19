import { useScope } from "@/features/admin/scope";
import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { getServices, type Service } from "@/shared/api/serviceMaster";
import type { Banner, Copy } from "@/shared/api/website";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { select, stamp } from "../accessFormat";
import { Plus, Image as Photo } from "lucide-react";
const card = "space-y-5 rounded-2xl border bg-card p-5 shadow-sm";
const label = "grid min-w-0 gap-2 text-sm font-medium";
const path = "/api/admin/";
const titles = {
  terms: "Terms & conditions",
  instructions: "Instructions & benefits",
  banners: "Promotional banners",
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
  const resource = page === "banners" ? "banners" : "service-content";
  const query = useQuery({
    queryKey: ["edit", resource],
    queryFn: async () => {
      const [services, data] = await Promise.all([
        getServices(true),
        apiRequest<{ content?: Copy[]; banners?: Banner[] }>(path + resource),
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
  const [item, edit] = useState<Banner | null>(null);
  const scope = useScope();
  const banners = query.data?.banners?.filter(
    (b) => !scope.id || scope.id === b.service,
  );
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
  async function save(
    url: string,
    method: "POST" | "PUT" | "DELETE",
    body?: unknown,
  ) {
    clear();
    lock(true);
    try {
      await apiRequest(path + url, { method, body });
      await query.refetch();
      void client.invalidateQueries({ queryKey: ["website-content"] });
      edit(null);
      notice(method === "DELETE" ? "Banner deleted." : "Changes saved.");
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
            {page === "banners"
              ? "Manage placements and publishing times in IST."
              : "Publish service content in English, Hindi and Hinglish."}
          </p>
        </div>
        {page === "banners" && !item && service && (
          <Button
            onClick={() => {
              clear();
              edit({
                _id: "",
                service,
                title: "",
                image: "",
                active: false,
                order: 1,
                placement: "home",
                cta: "View details",
              });
            }}
          >
            <Plus />
            Add banner
          </Button>
        )}
      </div>
      {query.isPending ? (
        <p>Loading…</p>
      ) : query.isError ? (
        <Button variant="outline" onClick={() => query.refetch()}>
          Retry loading
        </Button>
      ) : !service ? (
        <p>Create a service first.</p>
      ) : null}
      {message && (
        <p role="status" className="text-success-700">
          {message}
        </p>
      )}
      {service &&
        (page === "banners" ? (
          item ? (
            <BannerForm
              services={services}
              item={item}
              cancel={() => {
                clear();
                edit(null);
              }}
              busy={busy}
              submit={(body) =>
                save(
                  "banners" + (item._id ? "/" + item._id : ""),
                  item._id ? "PUT" : "POST",
                  body,
                )
              }
            />
          ) : (
            <div className="grid gap-4">
              {!banners?.length && <p className={card}>No banners yet.</p>}
              {banners?.map((b) => (
                <article
                  className="flex flex-wrap items-center gap-5 rounded-2xl border bg-card p-4 shadow-sm"
                  key={b._id}
                >
                  <img
                    alt=""
                    src={previewUrl(b.image)}
                    className="h-24 w-40 rounded-lg bg-muted object-contain"
                  />
                  <div className="min-w-0 flex-1 space-y-1 text-sm">
                    <p className="font-semibold text-primary">{state(b)}</p>
                    <h2 className="break-words text-lg font-bold">{b.title}</h2>
                    <p>
                      {services.find((s) => s._id === b.service)?.name} ·{" "}
                      {b.placement === "service" ? "Service page" : "Homepage"}{" "}
                      · #{b.order}
                    </p>
                    <p className="text-muted-foreground">
                      {b.startsAt ? stamp(b.startsAt) : "Immediate"} –{" "}
                      {b.endsAt ? stamp(b.endsAt) : "No end date"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => {
                        clear();
                        edit(b);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      disabled={busy}
                      onClick={() => {
                        if (window.confirm("Delete " + b.title + "?"))
                          void save("banners/" + b._id, "DELETE");
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : (
          <form
            className={card}
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const read = (k: string) => String(data.get(k) ?? "").trim();
              const lines = (k: string) =>
                read(k)
                  .split("\n")
                  .map((v) => v.trim())
                  .filter(Boolean);
              void save("service-content/" + service, "PUT", {
                section: page,
                locale,
                ...(page === "terms"
                  ? { terms: read("terms") }
                  : {
                      instructions: read("instructions"),
                      promotion: read("promotion"),
                      features: lines("features"),
                      benefits: lines("benefits"),
                    }),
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
              {page === "terms" ? (
                <label className={label + " sm:col-span-2"}>
                  Terms & conditions
                  <Textarea
                    name="terms"
                    rows={14}
                    maxLength={30000}
                    defaultValue={row?.terms}
                  />
                </label>
              ) : (
                <>
                  <label className={label + " sm:col-span-2"}>
                    Promotional text
                    <Textarea
                      name="promotion"
                      maxLength={2000}
                      defaultValue={row?.promotion}
                    />
                  </label>
                  <label className={label}>
                    Features · one per line
                    <Textarea
                      name="features"
                      rows={5}
                      defaultValue={row?.features?.join("\n")}
                    />
                  </label>
                  <label className={label}>
                    Benefits · one per line
                    <Textarea
                      name="benefits"
                      rows={5}
                      defaultValue={row?.benefits?.join("\n")}
                    />
                  </label>
                  <label className={label + " sm:col-span-2"}>
                    Instructions
                    <Textarea
                      name="instructions"
                      rows={6}
                      maxLength={10000}
                      defaultValue={row?.instructions}
                    />
                  </label>
                </>
              )}
            </fieldset>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Missing translations use available service content.
              </p>
              <Button disabled={busy}>Save changes</Button>
            </div>
          </form>
        ))}
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
function state(b: Banner) {
  if (!b.active) return "Inactive";
  if (b.endsAt && Date.parse(b.endsAt) <= Date.now()) return "Expired";
  if (b.startsAt && Date.parse(b.startsAt) > Date.now()) return "Scheduled";
  return "Active";
}
function previewUrl(src?: string) {
  return src?.replace(/^\/api\/website\/media\//, "/api/admin/banners/");
}
function usePreview(file?: File) {
  const [url, set] = useState("");
  useEffect(() => {
    if (!file) return;
    const next = URL.createObjectURL(file);
    set(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return file ? url : "";
}
const ist = (value?: string) =>
  value
    ? new Date(Date.parse(value) + 19800000).toISOString().slice(0, 16)
    : "";
function BannerForm({
  services,
  item,
  busy,
  cancel,
  submit,
}: {
  services: Service[];
  item: Banner;
  busy: boolean;
  cancel: () => void;
  submit: (body: FormData) => void;
}) {
  const [b, set] = useState(item),
    [desktop, d] = useState<File>(),
    [mobile, m] = useState<File>(),
    [small, resize] = useState(false);
  const large = usePreview(desktop) || previewUrl(b.image),
    compact = usePreview(mobile) || previewUrl(b.mobileImage),
    src = small && compact ? compact : large;
  const slug = services.find((s) => s._id === b.service)?.slug;
  return (
    <form
      className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]"
      onSubmit={(e) => {
        e.preventDefault();
        const body = new FormData(e.currentTarget);
        body.set("active", String(b.active));
        body.set("service", b.service);
        for (const k of ["startsAt", "endsAt"]) {
          const v = body.get(k);
          if (v) body.set(k, new Date(v + "+05:30").toISOString());
        }
        if (desktop) body.set("cardImage", desktop);
        if (mobile) body.set("heroImage", mobile);
        submit(body);
      }}
    >
      <fieldset disabled={busy} className={card + " min-w-0"}>
        <h2 className="font-semibold">
          {item._id ? "Edit banner" : "New banner"}
        </h2>
        <label className={label}>
          Title
          <Input
            name="title"
            required
            maxLength={140}
            value={b.title}
            onChange={(e) => set({ ...b, title: e.target.value })}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Services
            items={services}
            value={b.service}
            change={(service) => set({ ...b, service })}
          />
          <label className={label}>
            Placement
            <select
              className={select}
              name="placement"
              defaultValue={b.placement ?? "home"}
            >
              <option value="home">Homepage</option>
              <option value="service">Service page</option>
            </select>
          </label>
          <label className={label}>
            Desktop image
            <Input
              type="file"
              required={!b.image}
              accept="image/png,image/webp,image/jpeg"
              onChange={(e) => d(e.target.files?.[0])}
            />
          </label>
          <label className={label}>
            Mobile image
            <Input
              type="file"
              accept="image/png,image/webp,image/jpeg"
              onChange={(e) => m(e.target.files?.[0])}
            />
          </label>
        </div>
        <p className="text-xs text-muted-foreground">
          JPG, PNG or WebP · 5 MB each. Desktop image is used if mobile is
          blank.
        </p>
        <label className={label}>
          CTA label
          <Input
            name="cta"
            maxLength={40}
            required
            value={b.cta ?? "View details"}
            onChange={(e) => set({ ...b, cta: e.target.value })}
          />
        </label>
        <label className={label}>
          <span className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={b.link === "/@service-action"}
              onChange={(e) =>
                set({ ...b, link: e.target.checked ? "/@service-action" : "" })
              }
            />
            Open the selected service workflow
          </span>
        </label>
        <label className={label}>
          Detail page URL (optional)
          {b.link === "/@service-action" && (
            <input type="hidden" name="link" value="/@service-action" />
          )}
          <Input
            name="link"
            maxLength={1500}
            placeholder={"/services/" + slug}
            disabled={b.link === "/@service-action"}
            value={b.link === "/@service-action" ? "" : (b.link ?? "")}
            onChange={(e) => set({ ...b, link: e.target.value })}
          />
        </label>
        <p className="text-xs text-muted-foreground">
          Workflow banners appear only while the service accepts requests.
          Otherwise, leave the URL blank for the details page or enter a site
          path or HTTPS link.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>
            Start (IST)
            <Input
              type="datetime-local"
              name="startsAt"
              defaultValue={ist(b.startsAt)}
            />
          </label>
          <label className={label}>
            End (IST)
            <Input
              type="datetime-local"
              name="endsAt"
              defaultValue={ist(b.endsAt)}
            />
          </label>
          <label className={label}>
            Display order
            <Input
              required
              type="number"
              min={0}
              max={999999}
              name="order"
              defaultValue={b.order}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={b.active}
              onChange={(e) => set({ ...b, active: e.target.checked })}
            />
            Active
          </label>
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={cancel}>
            Cancel
          </Button>
          <Button disabled={busy}>Save banner</Button>
        </div>
      </fieldset>
      <aside className={card + " min-w-0 xl:sticky xl:top-24"}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Preview</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => resize(!small)}
          >
            {small ? "Show desktop" : "Show mobile"}
          </Button>
        </div>
        <div
          className={
            "mx-auto overflow-hidden rounded-xl border " +
            (small ? "max-w-64" : "")
          }
        >
          {src ? (
            <img
              alt="Banner preview"
              className="max-h-80 w-full bg-muted object-contain"
              src={src}
            />
          ) : (
            <div className="grid h-36 place-items-center bg-muted">
              <Photo />
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 p-4">
            <strong className="break-all">{b.title || "Banner title"}</strong>
            <span className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
              {b.cta ?? "View details"} →
            </span>
          </div>
        </div>
        <p className="break-all text-xs text-muted-foreground">
          {b.link === "/@service-action"
            ? "Selected service workflow"
            : b.link || "/services/" + slug}
        </p>
      </aside>
    </form>
  );
}
