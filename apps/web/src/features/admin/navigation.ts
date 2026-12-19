import {
  SlidersHorizontal,
  Image as Photo,
  BookOpen,
  FileText,
  Banknote,
  BarChart3,
  Car,
  CircleHelp,
  Info,
  LayoutDashboard,
  Layers,
  MessageSquareText,
  Tags,
  ShieldCheck,
  Ticket,
  UserCog,
  Users,
  Video,
  Store,
  ClipboardList,
  UserPlus,
  Wallet,
} from "lucide-react";
export const groups = [
  {
    title: "Overview",
    links: [
      { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
      { label: "Tutorials", path: "/admin/tutorials", icon: BookOpen },
      {
        label: "Business rules",
        path: "/admin/business-rules",
        icon: SlidersHorizontal,
      },
      {
        label: "Complaints & support",
        path: "/admin/complaints",
        icon: ClipboardList,
      },
      { label: "Enquiries", path: "/admin/enquiries", icon: MessageSquareText },
    ],
  },
  {
    title: "Review & Rating",
    links: [
      { label: "Plans & pricing", path: "/admin/review-plans", icon: Tags },
      {
        label: "Review operations",
        path: "/admin/reviews",
        icon: ClipboardList,
      },
    ],
  },
  {
    title: "People",
    links: [
      { label: "Users", path: "/admin/users", icon: Users },
      { label: "Driver wallets", path: "/admin/wallets", icon: Wallet },
      { label: "Drivers", path: "/admin/driver-directory", icon: Car },
      { label: "Agents", path: "/admin/agents", icon: UserCog },
      {
        label: "Registration requests",
        path: "/admin/registrations",
        icon: UserPlus,
      },
      { label: "Franchises", path: "/admin/franchises", icon: Store },
      {
        label: "Partner enquiries",
        path: "/admin/agent-requests",
        icon: ClipboardList,
      },
    ],
  },
  {
    title: "Sales & services",
    links: [
      {
        label: "Partner commissions",
        path: "/admin/partner-commissions",
        icon: Wallet,
      },
      { label: "Payments", path: "/admin/payments", icon: Banknote },
      { label: "Purchases", path: "/admin/drivers", icon: Car },
      {
        label: "Withdrawals",
        path: "/admin/withdraw-requests",
        icon: Banknote,
      },
      { label: "Coupons", path: "/admin/coupons", icon: Ticket },
      { label: "Coupon usage", path: "/admin/coupon-usage", icon: BarChart3 },
      { label: "Manage services", path: "/admin/services", icon: Layers },
      { label: "Plans & services", path: "/admin/plans-services", icon: Tags },
      {
        label: "Safar Suraksha plans",
        path: "/admin/wahano-safar-suraksha-plans",
        icon: ShieldCheck,
      },
    ],
  },
  {
    title: "Website",
    links: [
      { label: "About us", path: "/admin/about", icon: Info },
      { label: "FAQs", path: "/admin/faqs", icon: CircleHelp },
      { label: "Promotional banners", path: "/admin/banners", icon: Photo },
      {
        label: "Instructions & benefits",
        path: "/admin/instructions",
        icon: BookOpen,
      },
      { label: "Terms & conditions", path: "/admin/terms", icon: FileText },
      { label: "Education videos", path: "/admin/education", icon: Video },
      { label: "Categories", path: "/admin/categories", icon: Tags },
    ],
  },
] as const;
export function currentPage(path: string) {
  if (path.startsWith("/admin/partners/")) path = "/admin/partner-commissions";
  for (const group of groups) {
    const link = group.links.find(
      (item) => path === item.path || path.startsWith(item.path + "/"),
    );
    if (link) return { group: group.title, link };
  }
  return { group: groups[0].title, link: groups[0].links[0] };
}
