import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { apiRequest } from "@/shared/api/api";
import { companyKey, type CompanyRecord } from "@/shared/api/companySettings";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

export const Route = createFileRoute("/admin/company-settings")({
  component: CompanySettings,
});
const path = "/api/admin/company-settings";
function CompanySettings() {
  const query = useQuery({
    queryKey: ["admin-company-settings"],
    queryFn: async () =>
      (await apiRequest<{ company: CompanyRecord }>(path)).company,
    refetchOnWindowFocus: false,
    gcTime: 0,
  });
  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-bold">Company Settings</h1>
      {query.isPending ? (
        <p>Loading…</p>
      ) : query.error || !query.data ? (
        <div role="alert">
          {query.error?.message}
          <Button variant="outline" onClick={() => void query.refetch()}>
            Retry
          </Button>
        </div>
      ) : (
        <Editor
          key={query.dataUpdatedAt}
          initial={query.data}
          reload={() => void query.refetch()}
        />
      )}
    </section>
  );
}
const fields = [
  ["brandName", "Brand name"],
  ["companyName", "Registered company name"],
  ["websiteUrl", "Official website"],
  ["cin", "CIN"],
  ["callingNumber", "Calling number"],
  ["whatsappNumber", "WhatsApp number"],
  ["grievanceNumber", "Privacy / grievance number"],
  ["supportEmail", "Support email"],
  ["address", "Registered office address"],
  ["logoUrl", "ImageKit logo URL"],
] as const;
function Editor({
  initial,
  reload,
}: {
  initial: CompanyRecord;
  reload: () => void;
}) {
  const [draft, set] = useState(initial),
    [emails, setEmails] = useState(initial.adminEmails.join(", ")),
    [busy, lock] = useState(false),
    [notice, inform] = useState(""),
    [error, fail] = useState("");
  const cache = useQueryClient();
  return (
    <form
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        lock(true);
        fail("");
        inform("");
        try {
          const { company } = await apiRequest<{ company: CompanyRecord }>(
            path,
            {
              method: "PUT",
              body: {
                ...draft,
                adminEmails: emails
                  .split(",")
                  .map((v) => v.trim())
                  .filter(Boolean),
              },
            },
          );
          set(company);
          setEmails(company.adminEmails.join(", "));
          inform("Company settings saved.");
          await cache.invalidateQueries({ queryKey: companyKey });
        } catch (err) {
          fail(err instanceof Error ? err.message : "Unable to save settings.");
        } finally {
          lock(false);
        }
      }}
    >
      <section className="rounded-xl border bg-card p-5 space-y-4">
        <h2 className="font-bold">Company information & public contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([key, label]) => (
            <label
              key={key}
              className={
                "grid gap-1 text-sm " +
                (key === "address" || key === "logoUrl" ? "sm:col-span-2" : "")
              }
            >
              {label}
              <Input
                required={key !== "cin"}
                value={draft[key]}
                disabled={busy}
                onChange={(e) => set((d) => ({ ...d, [key]: e.target.value }))}
              />
            </label>
          ))}
        </div>
      </section>
      <section className="rounded-xl border bg-card p-5 space-y-3">
        <h2 className="font-bold">Internal administration</h2>
        <label className="grid gap-2 text-sm">
          Admin notification emails
          <Input
            value={emails}
            disabled={busy}
            onChange={(e) => setEmails(e.target.value)}
            placeholder="Separate email addresses by commas"
          />
        </label>
        <p className="text-sm text-muted-foreground">
          Private recipients only. Changing recipients does not enable email
          delivery or change login / password reset accounts.
        </p>
      </section>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <div className="flex gap-3">
        <Button disabled={busy}>Save settings</Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={reload}
        >
          Reload
        </Button>
      </div>
    </form>
  );
}
