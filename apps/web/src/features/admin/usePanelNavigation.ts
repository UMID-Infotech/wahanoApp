import { useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/shared/context/AuthContext";
import { groups, currentPage } from "./navigation";

const permissions: Record<string, string[]> = {
  dashboard: ["dashboard"],
  complaints: ["complaints"],
  "review-plans": ["pricing"],
  reviews: ["reviews", "subscriptions", "rides", "trials"],
  "driver-directory": ["drivers"],
  agents: ["agents"],
  registrations: ["registrations"],
  franchises: ["franchises"],
  "partner-commissions": ["commissions"],
  payments: ["finance"],
  services: ["services"],
  drivers: ["salesSummary"],
};
export function usePanelNavigation() {
  const { user } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash });
  const staff = user?.role === "sub_admin";
  const menu = staff
    ? groups
        .map((group) => ({
          ...group,
          links: group.links
            .filter((link) =>
              permissions[link.path.slice(7)]?.some((key) =>
                user.reviewPermissions?.includes(key),
              ),
            )
            .map((link) =>
              link.path === "/admin/drivers"
                ? { ...link, label: "Sales" }
                : link,
            ),
        }))
        .filter((group) => group.links.length)
    : groups.map((group) => ({
        ...group,
        links: group.links.filter(
          (link) => link.path !== "/admin/wahano-safar-suraksha-plans",
        ),
      }));
  const links = menu.flatMap((g) => [...g.links]);
  const selected =
    links.find((link) => link.path.slice(7) === hash) ?? links[0];
  const active = staff
    ? {
        group:
          menu.find((g) => g.links.some((link) => link.path === selected?.path))
            ?.title ?? "WAHANO",
        link: selected ?? { path: "/review-desk" as const, label: "Sub-admin" },
      }
    : currentPage(
        path.startsWith("/admin/wahano-safar-suraksha-plans")
          ? "/admin/plans-services"
          : path,
      );
  return {
    staff,
    menu,
    active,
    home: staff ? ("/review-desk" as const) : ("/admin/dashboard" as const),
  };
}
