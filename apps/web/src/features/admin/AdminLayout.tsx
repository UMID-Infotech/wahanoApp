import type { ReactNode } from "react";
import { SalesPeriod } from "./salesPeriod";
import { rangeFor } from "./period";
import { Scope, remember } from "./scope";
import { getServices } from "@/shared/api/serviceMaster";
import { useQuery } from "@tanstack/react-query";
import { Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminSidebar } from "./components/AdminSidebar";
import { AdminHeader } from "./components/AdminHeader";

export function AdminLayout() {
  const path =
    useRouterState({ select: (s) => s.location.pathname }).split("/")[2] ?? "";
  const [selected, set] = useState(() => {
    try {
      return sessionStorage.getItem("wahano.service") || "";
    } catch {
      return "";
    }
  });
  const query = useQuery({
    queryKey: ["admin-services"],
    queryFn: () => getServices(true),
  });
  const services = query.data ?? [];
  const item = services.find((s) => s._id === selected);
  const choose = (id: string) => {
    remember(id);
    set(id);
  };
  const [reportHeader, setReportHeader] = useState<HTMLDivElement | null>(null);
  const scope = {
    reportHeader,
    setReportHeader,
    shared: true,
    services,
    choose,
    id: item?._id ?? "",
    code: item?.code ?? "",
    name: item?.name ?? "All Services",
    refresh: () => void query.refetch(),
  };
  const single = [
    "drivers",
    "about",
    "wahano-safar-suraksha-plans",
    "withdraw-requests",
  ].includes(path)
    ? "SAFAR_SURAKSHA"
    : ["reviews", "review-plans"].includes(path)
      ? "REVIEW_RATING"
      : "";
  const fixed = services.find((s) => s.code === single);
  const general = ["enquiries", "agent-requests"].includes(path);
  const globalPage = [
    "tutorials",
    "users",
    "services",
    "categories",
    "business-rules",
    "education",
    "registrations",
  ].includes(path);
  const incompatible = item && (general || (single && single !== item.code));
  const label = globalPage
    ? "Global settings & records · independent of service"
    : general
      ? "Unassigned · no service link"
      : single
        ? (fixed?.name ?? single)
        : scope.name;
  const [period, setPeriod] = useState(() => rangeFor("all"));
  return (
    <Scope.Provider value={scope}>
      <AdminShell>
        {" "}
        <SalesPeriod.Provider value={{ period, setPeriod }}>
          {(path !== "dashboard" || query.isError) && (
            <div className="mb-4 flex flex-wrap items-center gap-3 text-sm font-semibold text-copy-600">
              {label}
              {query.isError && (
                <button onClick={scope.refresh}>
                  Service list unavailable · Retry
                </button>
              )}
            </div>
          )}
          {selected && !query.data ? (
            <button onClick={() => choose("")}>Clear service selection</button>
          ) : incompatible ? (
            <div className="rounded-xl border bg-surface p-6">
              No {item.name} records in this section.{" "}
              <button
                className="underline"
                onClick={() => choose(fixed?._id ?? "")}
              >
                Switch to {fixed?.name ?? "All Services"}
              </button>
            </div>
          ) : (
            <Outlet key={globalPage ? "global" : scope.id} />
          )}
        </SalesPeriod.Provider>
      </AdminShell>{" "}
    </Scope.Provider>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    try {
      setCompact(localStorage.getItem("wahano.admin.compact") === "1");
    } catch {
      /* Storage may be disabled. */
    }
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  function toggle() {
    setCompact(!compact);
    try {
      localStorage.setItem("wahano.admin.compact", compact ? "0" : "1");
    } catch {
      /* Keep this session's selection. */
    }
  }
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AdminSidebar compact={compact} open={open} onOpenChange={setOpen} />
      <div className={compact ? "lg:ml-20" : "lg:ml-64"}>
        <AdminHeader
          compact={compact}
          toggle={toggle}
          onMenuClick={() => setOpen(true)}
        />
        <main className="mx-auto min-w-0 max-w-[1680px] p-4 sm:p-6 xl:p-8">
          {children}{" "}
        </main>
      </div>
    </div>
  );
}
