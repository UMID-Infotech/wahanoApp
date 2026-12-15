import { SalesPeriod } from "./salesPeriod";
import { rangeFor } from "./period";
import { Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminSidebar } from "./components/AdminSidebar";
import { AdminHeader } from "./components/AdminHeader";

export function AdminLayout() {
  const [period, setPeriod] = useState(() => rangeFor("all"));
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
          <SalesPeriod.Provider value={{ period, setPeriod }}>
            <Outlet />
          </SalesPeriod.Provider>
        </main>
      </div>
    </div>
  );
}
