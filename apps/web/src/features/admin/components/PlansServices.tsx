import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { getServiceSettings } from "@/shared/api/serviceMaster";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { useScope } from "../scope";
import { Link } from "@tanstack/react-router";

type Product = {
  id: string;
  name: string;
  slug: string;
  status: string;
  product: number | null;
  source: string;
  updatedAt: string;
};
const endpoint = "/api/admin/provider-plans";

function Mapping({
  plan,
  refresh,
}: {
  plan: Product;
  refresh: () => Promise<unknown>;
}) {
  const [value, set] = useState(String(plan.product ?? ""));
  const [busy, lock] = useState(false);
  const [message, tell] = useState("");
  return (
    <form
      className="grid gap-3 border-t py-4 md:grid-cols-[1fr_12rem_auto] md:items-end"
      onSubmit={async (e) => {
        e.preventDefault();
        const product = Number(value);
        if (busy || !Number.isSafeInteger(product) || product < 1) return;
        if (
          !window.confirm(
            "Use Lawyered product " +
              product +
              " for new orders of " +
              plan.name +
              "? Check the provider environment first.",
          )
        )
          return;
        lock(true);
        tell("");
        try {
          await apiRequest(endpoint + "/" + plan.id, {
            method: "PATCH",
            body: { product, updatedAt: plan.updatedAt },
          });
          tell("Mapping saved.");
          await refresh();
        } catch (error) {
          tell(
            error instanceof Error
              ? error.message
              : "Mapping could not be saved.",
          );
        } finally {
          lock(false);
        }
      }}
    >
      <div>
        <strong>{plan.name}</strong>
        <p className="break-all text-sm text-muted-foreground">
          {plan.slug} · {plan.status}
        </p>
        <p className={plan.product ? "text-sm" : "text-sm text-destructive"}>
          {plan.product
            ? plan.source + " · " + plan.product
            : "Unmapped · checkout blocked"}
        </p>
      </div>
      <label className="grid gap-1 text-sm">
        Lawyered product ID
        <Input
          required
          type="number"
          step="1"
          min="1"
          max={Number.MAX_SAFE_INTEGER}
          value={value}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <Button
        disabled={busy || !value || Number(value) === plan.product}
        type="submit"
      >
        {busy ? "Saving…" : "Save mapping"}
      </Button>
      {message && (
        <p className="md:col-span-3" role="status">
          {message}
        </p>
      )}
    </form>
  );
}

function Products() {
  const query = useQuery({
    queryKey: ["provider-plans"],
    queryFn: () => apiRequest<{ plans: Product[] }>(endpoint),
    retry: false,
  });
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">Lawyered product mapping</h3>
        <Button variant="outline" onClick={() => void query.refetch()}>
          Refresh plans
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Use the product ID for this environment. A saved ID takes priority over
        the slug mapping for new orders.
      </p>
      {query.isPending && <p>Loading plans…</p>}
      {query.error && <p role="alert">{query.error.message}</p>}
      {query.data?.plans.length === 0 && (
        <p>Create your first Safar Suraksha plan in the plan editor.</p>
      )}
      {query.data?.plans.map((p) => (
        <Mapping key={p.id + p.updatedAt} plan={p} refresh={query.refetch} />
      ))}
    </div>
  );
}

export function PlansServices() {
  const scope = useScope();
  const query = useQuery({
    queryKey: ["service-settings"],
    queryFn: getServiceSettings,
    retry: false,
  });
  if (query.error) return <p role="alert">{query.error.message}</p>;
  if (!query.data) return <p>Loading services…</p>;
  const { services, integrations = [] } = query.data;
  const s = services.find((row) => row._id === scope.id);
  const connection =
    s &&
    integrations.find(
      (i) =>
        i.code === s.code ||
        (!i.code &&
          i.key ===
            (s.integration ?? (s.badgeRequests ? "verification" : "none"))),
    );
  const editor =
    connection?.key === "lawyered"
      ? "/admin/wahano-safar-suraksha-plans"
      : connection?.key === "review"
        ? "/admin/review-plans"
        : "/admin/services";
  return (
    <div className="max-w-5xl space-y-5">
      <h1 className="text-2xl font-bold">Plans &amp; services</h1>
      <label className="grid max-w-lg gap-2 text-sm">
        Select a service
        <select
          className="h-11 rounded-md border bg-background px-3"
          value={s?._id ?? ""}
          onChange={(e) => scope.choose(e.target.value)}
        >
          <option value="">Choose a service…</option>
          {services.map((row) => (
            <option key={row._id} value={row._id}>
              {row.name}
            </option>
          ))}
        </select>
      </label>
      {!s ? (
        <Link className="underline" to="/admin/services">
          Add or manage services
        </Link>
      ) : (
        <section className="space-y-5 rounded-xl border bg-card p-5">
          <div>
            <h2 className="text-xl font-semibold">{s.name}</h2>
            <p>
              {connection?.name ?? "Information only"} ·{" "}
              {s.isActive ? "Active" : "Inactive"} ·{" "}
              {s.comingSoon
                ? "Coming soon"
                : s.purchaseEnabled && connection
                  ? "Purchases enabled"
                  : "Sales off"}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to={editor}>
                {s.builtIn ? "Add or edit plans" : "Manage fixed offer"}
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/admin/banners">Promotional banners</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/admin/instructions">Instructions &amp; benefits</Link>
            </Button>
            {s.isActive && s.webVisible && (
              <Button variant="outline" asChild>
                <a
                  href={"/services/" + s.slug}
                  target="_blank"
                  rel="noreferrer"
                >
                  View website
                </a>
              </Button>
            )}
          </div>
          {connection?.key === "lawyered" && <Products />}
          {connection?.key === "verification" && (
            <p>Only a manual approval grants a badge.</p>
          )}
        </section>
      )}
    </div>
  );
}
