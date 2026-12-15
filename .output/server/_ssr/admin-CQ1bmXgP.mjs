import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { f as Outlet, g as Link, l as useRouterState, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { B as Layers, Ct as Banknote, I as LogOut, N as Menu, U as Info, Z as Globe, _ as Tags, ct as CircleQuestionMark, g as Ticket, gt as Car, ht as ChartColumn, j as MessageSquareText, o as Video, p as UserCog, pt as ChevronDown, s as Users, vt as CalendarCheck, x as ShieldCheck, z as LayoutDashboard } from "../_libs/lucide-react.mjs";
import { t as cn } from "./utils-ClD7GAFb.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { r as ROLE_LABELS, t as ROLES } from "./auth-Dj8-dzaH.mjs";
import { t as Badge } from "./badge-DwwjjpeI.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { a as DropdownMenuItem, c as DropdownMenuTrigger, d as Separator, i as DropdownMenuContent, l as PanelLayout, n as AvatarFallback, o as DropdownMenuLabel, r as DropdownMenu, s as DropdownMenuSeparator, t as Avatar, u as PrivateRoute } from "./dropdown-menu-Bfrbb57A.mjs";
import { a as SheetHeader, n as SheetContent, o as SheetTitle, r as SheetDescription, t as Sheet } from "./sheet-DScuxeTE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-CQ1bmXgP.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var menuItems = [
	{
		title: "Dashboard",
		path: "/admin/dashboard",
		icon: LayoutDashboard
	},
	{
		title: "Enquiry",
		path: "/admin/enquiries",
		icon: MessageSquareText
	},
	{
		title: "Website",
		icon: Globe,
		children: [
			{
				title: "Manage Services",
				path: "/admin/services",
				icon: Layers
			},
			{
				title: "FAQs",
				path: "/admin/faqs",
				icon: CircleQuestionMark
			},
			{
				title: "Education Videos",
				path: "/admin/education",
				icon: Video
			},
			{
				title: "Category",
				path: "/admin/categories",
				icon: Tags
			},
			{
				title: "Wahano Safar Suraksha Plans",
				path: "/admin/wahano-safar-suraksha-plans",
				icon: ShieldCheck
			},
			{
				title: "About Us",
				path: "/admin/about",
				icon: Info
			}
		]
	},
	{
		title: "Agents",
		path: "/admin/agents",
		icon: UserCog
	},
	{
		title: "Coupons",
		path: "/admin/coupons",
		icon: Ticket
	},
	{
		title: "Coupon Usage",
		path: "/admin/coupon-usage",
		icon: ChartColumn
	},
	{
		title: "Withdraw Requests",
		path: "/admin/withdraw-requests",
		icon: Banknote
	},
	{
		title: "Users",
		path: "/admin/users",
		icon: Users
	},
	{
		title: "Purchase",
		path: "/admin/drivers",
		icon: Car
	},
	{
		title: "Bookings",
		icon: CalendarCheck
	}
];
var linkClassName = "w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90";
function SidebarGroup({ item, onNavigate }) {
	const Icon = item.icon;
	const children = item.children ?? [];
	const contentId = `admin-sidebar-group-${item.title.toLowerCase().replace(/\s+/g, "-")}`;
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	const isActive = children.some((child) => pathname === child.path || pathname.startsWith(`${child.path}/`));
	const [isOpen, setIsOpen] = (0, import_react.useState)(isActive);
	(0, import_react.useEffect)(() => {
		if (isActive) setIsOpen(true);
	}, [isActive]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		type: "button",
		variant: "ghost",
		"aria-expanded": isOpen,
		"aria-controls": contentId,
		onClick: () => setIsOpen((current) => !current),
		className: cn("w-full justify-start gap-3 px-4 text-muted-foreground", isActive && "font-semibold text-foreground"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {}),
			item.title,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
				"aria-hidden": "true",
				className: cn("ml-auto transition-transform duration-200", isOpen && "rotate-180")
			})
		]
	}), isOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		id: contentId,
		className: "mt-1 ml-6 space-y-1 border-l border-border pl-2",
		children: children.map((child) => {
			const ChildIcon = child.icon;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "ghost",
				className: cn(linkClassName, "h-auto min-h-9 whitespace-normal py-2 text-left"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: child.path,
					onClick: onNavigate,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChildIcon, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "min-w-0 break-words",
						children: child.title
					})]
				})
			}, child.title);
		})
	})] });
}
function SidebarContent({ onNavigate }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex h-20 shrink-0 flex-col justify-center px-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-lg font-extrabold tracking-wide",
					children: "WAHANO"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Admin Panel"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "min-h-0 flex-1 space-y-1 overflow-y-auto p-4",
				children: menuItems.map((item) => {
					const Icon = item.icon;
					if (item.children) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarGroup, {
						item,
						onNavigate
					}, item.title);
					if (!item.path) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						disabled: true,
						className: "w-full justify-start gap-3 px-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {}),
							item.title,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								className: "ml-auto text-[10px] uppercase",
								children: "Soon"
							})
						]
					}, item.title);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						className: linkClassName,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: item.path,
							onClick: onNavigate,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {}), item.title]
						})
					}, item.title);
				})
			})
		]
	});
}
function AdminSidebar({ open, onOpenChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
		className: "fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border panel-sidebar bg-surface lg:block",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarContent, {})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "left",
			className: "w-64 gap-0 panel-sidebar bg-surface p-0 sm:max-w-64",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
				className: "sr-only",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Navigation" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Admin navigation menu" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarContent, { onNavigate: () => onOpenChange(false) })]
		})
	})] });
}
function AdminHeader({ onMenuClick }) {
	const { user, logout } = useAuth();
	const navigate = useNavigate();
	const handleLogout = async () => {
		await logout();
		await navigate({
			to: "/login",
			replace: true
		});
	};
	const initials = (user?.name ?? "AD").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border bg-surface px-4 sm:px-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				size: "icon",
				onClick: onMenuClick,
				className: "lg:hidden",
				"aria-label": "Open menu",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: "Administration"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "hidden text-sm text-muted-foreground sm:block",
				children: "Wahano Management Panel"
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "ghost",
				className: "h-auto gap-3 px-2 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
						className: "bg-primary font-bold text-primary-foreground",
						children: initials
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden text-left md:block",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: user?.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-normal text-muted-foreground",
							children: user ? ROLE_LABELS[user.role] : ""
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "hidden text-muted-foreground md:block" })
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
			align: "end",
			className: "w-56",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuLabel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium",
					children: user?.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-normal text-muted-foreground",
					children: user?.email
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
					onClick: handleLogout,
					className: "focus:bg-destructive/10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {}), "Logout"]
				})
			]
		})] })]
	});
}
function AdminLayout() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelLayout, {
		Sidebar: AdminSidebar,
		Header: AdminHeader,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
	});
}
function AdminRoute() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrivateRoute, {
		allowedRoles: [ROLES.ADMIN],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminLayout, {})
	});
}
//#endregion
export { AdminRoute as component };
