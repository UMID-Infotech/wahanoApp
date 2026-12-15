import { Outlet } from "@tanstack/react-router";
import { PanelLayout } from "@/shared/components/PanelLayout";
import { AdminSidebar } from "./components/AdminSidebar";
import { AdminHeader } from "./components/AdminHeader";
export function AdminLayout() {
  return (
    <PanelLayout Sidebar={AdminSidebar} Header={AdminHeader}>
      <Outlet />
    </PanelLayout>
  );
}
