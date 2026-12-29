import { ServiceManager } from "@/features/admin/components/ServiceManager";
import { RegistrationRequests } from "@/features/admin/components/RegistrationRequests";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { Business } from "@/features/admin/components/Business";
import { Complaints } from "@/features/admin/components/Complaints";
import { Payments } from "@/features/admin/components/Payments";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminShell } from "@/features/admin/AdminLayout";
import { usePanelNavigation } from "@/features/admin/usePanelNavigation";
import { useAuth } from "@/shared/context/AuthContext";
import { PrivateRoute } from "@/shared/components/auth/PrivateRoute";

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
  const { user } = useAuth();
  const access = user?.reviewPermissions ?? [];
  const { active } = usePanelNavigation();
  const tab = active.link.path.slice(7);
  const summaries: Record<string, string> = {
    "driver-directory": "drivers",
    agents: "agents",
    franchises: "franchises",
    drivers: "salesSummary",
    "partner-commissions": "commissions",
  };
  return (
    <AdminShell>
      {tab && summaries[tab] ? (
        <Summary key={tab} section={summaries[tab]!} />
      ) : tab === "services" ? (
        <>
          {access.includes("services") ? (
            <ServiceManager
              create={access.includes("createServices")}
              modify={access.includes("editServices")}
            />
          ) : (
            <h1 className="text-2xl font-bold">Manage Services</h1>
          )}
          {access.includes("pricing") && !access.includes("editServices") && (
            <ReviewPrices />
          )}
        </>
      ) : tab === "registrations" ? (
        <RegistrationRequests
          approveAllowed={access.includes("approveRegistrations")}
        />
      ) : tab === "dashboard" ? (
        <Business />
      ) : tab === "complaints" ? (
        <Complaints />
      ) : tab === "payments" ? (
        <Payments />
      ) : tab === "reviews" ? (
        <Reviews />
      ) : (
        <p>No sections assigned.</p>
      )}
    </AdminShell>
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
