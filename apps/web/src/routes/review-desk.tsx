import { ServiceManager } from "@/features/admin/components/ServiceManager";
import { RegistrationRequests } from "@/features/admin/components/RegistrationRequests";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { Business } from "@/features/admin/components/Business";
import { Complaints } from "@/features/admin/components/Complaints";
import { Payments } from "@/features/admin/components/Payments";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/shared/context/AuthContext";
import { PrivateRoute } from "@/shared/components/auth/PrivateRoute";
import { Button } from "@/shared/components/ui/button";
import { Reviews } from "@/features/admin/components/Reviews";
import { ReviewPrices } from "@/features/admin/components/ReviewPrices";
export const Route = createFileRoute("/review-desk")({
  component: () => (
    <PrivateRoute allowedRoles={["sub_admin"]}>
      <Desk />
    </PrivateRoute>
  ),
});
function Desk() {
  const { user, logout } = useAuth();
  const cache = useQueryClient();
  const access = user?.reviewPermissions ?? [];
  const hasReviews = access.some((k) =>
    ["reviews", "subscriptions", "rides", "trials"].includes(k),
  );
  const summaries: Record<string, string> = {
    Drivers: "drivers",
    Agents: "agents",
    Franchises: "franchises",
    Sales: "salesSummary",
    Commissions: "commissions",
  };
  const tabs = [
    ...Object.keys(summaries).filter((t) => access.includes(summaries[t]!)),
    ...(access.includes("services") ? ["Manage services"] : []),
    ...(access.includes("registrations") ? ["Franchise requests"] : []),
    ...(access.includes("dashboard") ? ["Dashboard"] : []),
    ...(hasReviews ? ["Review operations"] : []),
    ...(access.includes("pricing") ? ["Plans and pricing"] : []),
    ...(access.includes("finance") ? ["Finance"] : []),
    ...(access.includes("complaints") ? ["Complaints"] : []),
  ];
  const [selected, select] = useState("");
  const tab = tabs.includes(selected) ? selected : tabs[0];
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-brand-800 p-5 text-primary-foreground">
        <div>
          <h1 className="text-xl font-bold">Wahano · Staff desk</h1>
          <p>{user?.name} · Sub-Admin</p>
        </div>
        <Button
          variant="secondary"
          onClick={async () => {
            await logout();
            cache.clear();
          }}
        >
          Sign out
        </Button>
      </header>
      <nav className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Button
            key={t}
            variant={t === tab ? "default" : "outline"}
            onClick={() => select(t)}
          >
            {t}
          </Button>
        ))}
      </nav>
      {tab && summaries[tab] ? (
        <Summary key={tab} section={summaries[tab]!} />
      ) : tab === "Manage services" ? (
        <ServiceManager
          create={access.includes("createServices")}
          modify={access.includes("editServices")}
        />
      ) : tab === "Franchise requests" ? (
        <RegistrationRequests
          approveAllowed={access.includes("approveRegistrations")}
        />
      ) : tab === "Dashboard" ? (
        <Business />
      ) : tab === "Complaints" ? (
        <Complaints />
      ) : tab === "Finance" ? (
        <Payments />
      ) : tab === "Plans and pricing" ? (
        <ReviewPrices />
      ) : tab ? (
        <Reviews />
      ) : (
        <p>No sections assigned.</p>
      )}
    </main>
  );
}

function Summary({ section }: { section: string }) {
  const { user } = useAuth();
  const [term, search] = useState("");
  const query = useQuery({
    queryKey: ["staff", user?.id, section],
    queryFn: () =>
      apiRequest<{ rows: Record<string, string | number>[] }>(
        "/api/admin/staff/" + section,
      ),
  });
  if (query.error) return <p role="alert">{query.error.message}</p>;
  if (!query.data) return <p>Loading…</p>;
  const rows = query.data.rows.filter((row) =>
    Object.values(row).join(" ").toLowerCase().includes(term.toLowerCase()),
  );
  const keys = Object.keys(rows[0] ?? {});
  return (
    <section className="space-y-3">
      {["salesSummary", "commissions"].includes(section) && (
        <p>All services · All time</p>
      )}
      <input
        type="search"
        aria-label="Search records"
        placeholder="Search records"
        className="rounded-lg border p-2"
        value={term}
        onChange={(e) => search(e.target.value)}
      />
      {rows.length ? (
        <div className="overflow-auto max-h-[60vh]">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted sticky top-0">
              <tr>
                {keys.map((k) => (
                  <th className="p-3" key={k}>
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr className="border-b" key={i}>
                  {keys.map((k) => (
                    <td key={k} className="p-3">
                      {row[k]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No records found.</p>
      )}
    </section>
  );
}
