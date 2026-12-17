import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { f as Outlet, g as Link, l as useRouterState, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { At as ChevronDown, Bt as BookOpen, C as ShieldCheck, K as LogOut, L as PanelLeftOpen, Nt as ChartColumn, Ot as ChevronRight, Pt as Car, R as PanelLeftClose, S as SlidersHorizontal, St as ClipboardList, Tt as CircleQuestionMark, U as Menu, V as MessageSquareText, Vt as Banknote, X as LayoutDashboard, Z as Layers, _ as Tags, dt as FileText, et as Info, f as UserPlus, g as Ticket, i as Wallet, it as House, nt as Image, o as Video, p as UserCog, s as Users, y as Store } from "../_libs/lucide-react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { r as cn, t as Button } from "./button-CCy6fQ-1.mjs";
import { r as ROLE_LABELS, t as ROLES } from "./auth-BUnA4EVc.mjs";
import { t as PrivateRoute } from "./PrivateRoute-Wqoq_IPa.mjs";
import { a as SheetHeader, n as SheetContent, o as SheetTitle, r as SheetDescription, t as Sheet } from "./sheet-F1mG_lbj.mjs";
import { n as AvatarFallback, t as Avatar } from "./avatar-CPePPlNH.mjs";
import { a as DropdownMenuSeparator, i as DropdownMenuLabel, n as DropdownMenuContent, o as DropdownMenuTrigger, r as DropdownMenuItem, t as DropdownMenu } from "./dropdown-menu-CyD5Uj2I.mjs";
import { t as SalesPeriod } from "./salesPeriod-BDO9Wqnw.mjs";
import { i as rangeFor } from "./period-BiGaIXGv.mjs";
import { n as remember, r as useScope, t as Scope } from "./scope-B9NbQQzB.mjs";
import { n as getServices } from "./serviceMaster-B5xml9mn.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-NPIu2U3n.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var groups = [
	{
		title: "Overview",
		links: [
			{
				label: "Dashboard",
				path: "/admin/dashboard",
				icon: LayoutDashboard
			},
			{
				label: "Business rules",
				path: "/admin/business-rules",
				icon: SlidersHorizontal
			},
			{
				label: "Complaints & support",
				path: "/admin/complaints",
				icon: ClipboardList
			},
			{
				label: "Enquiries",
				path: "/admin/enquiries",
				icon: MessageSquareText
			}
		]
	},
	{
		title: "Review & Rating",
		links: [{
			label: "Plans & pricing",
			path: "/admin/review-plans",
			icon: Tags
		}, {
			label: "Review operations",
			path: "/admin/reviews",
			icon: ClipboardList
		}]
	},
	{
		title: "People",
		links: [
			{
				label: "Users",
				path: "/admin/users",
				icon: Users
			},
			{
				label: "Driver wallets",
				path: "/admin/wallets",
				icon: Wallet
			},
			{
				label: "Drivers",
				path: "/admin/driver-directory",
				icon: Car
			},
			{
				label: "Agents",
				path: "/admin/agents",
				icon: UserCog
			},
			{
				label: "Registration requests",
				path: "/admin/registrations",
				icon: UserPlus
			},
			{
				label: "Franchises",
				path: "/admin/franchises",
				icon: Store
			},
			{
				label: "Partner enquiries",
				path: "/admin/agent-requests",
				icon: ClipboardList
			}
		]
	},
	{
		title: "Sales & services",
		links: [
			{
				label: "Partner commissions",
				path: "/admin/partner-commissions",
				icon: Wallet
			},
			{
				label: "Payments",
				path: "/admin/payments",
				icon: Banknote
			},
			{
				label: "Purchases",
				path: "/admin/drivers",
				icon: Car
			},
			{
				label: "Withdrawals",
				path: "/admin/withdraw-requests",
				icon: Banknote
			},
			{
				label: "Coupons",
				path: "/admin/coupons",
				icon: Ticket
			},
			{
				label: "Coupon usage",
				path: "/admin/coupon-usage",
				icon: ChartColumn
			},
			{
				label: "Manage services",
				path: "/admin/services",
				icon: Layers
			},
			{
				label: "Safar Suraksha plans",
				path: "/admin/wahano-safar-suraksha-plans",
				icon: ShieldCheck
			}
		]
	},
	{
		title: "Website",
		links: [
			{
				label: "About us",
				path: "/admin/about",
				icon: Info
			},
			{
				label: "FAQs",
				path: "/admin/faqs",
				icon: CircleQuestionMark
			},
			{
				label: "Promotional banners",
				path: "/admin/banners",
				icon: Image
			},
			{
				label: "Instructions & benefits",
				path: "/admin/instructions",
				icon: BookOpen
			},
			{
				label: "Terms & conditions",
				path: "/admin/terms",
				icon: FileText
			},
			{
				label: "Education videos",
				path: "/admin/education",
				icon: Video
			},
			{
				label: "Categories",
				path: "/admin/categories",
				icon: Tags
			}
		]
	}
];
function currentPage(path) {
	if (path.startsWith("/admin/partners/")) path = "/admin/partner-commissions";
	for (const group of groups) {
		const link = group.links.find((item) => path === item.path || path.startsWith(item.path + "/"));
		if (link) return {
			group: group.title,
			link
		};
	}
	return {
		group: groups[0].title,
		link: groups[0].links[0]
	};
}
function Navigation({ compact = false, close }) {
	const path = useRouterState({ select: (s) => s.location.pathname });
	const active = currentPage(path);
	const [hidden, setHidden] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		setHidden((prev) => prev.filter((x) => x !== active.group));
	}, [active.group, path]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/admin/dashboard",
			onClick: close,
			className: cn("flex h-20 shrink-0 items-center gap-3 border-b", compact ? "justify-center" : "px-5"),
			"aria-label": "Wahano dashboard",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "relative grid size-10 place-items-center text-2xl font-bold",
				children: ["W", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					onError: (e) => {
						e.currentTarget.hidden = true;
					},
					src: "/logo/favicon.png",
					className: "absolute inset-0 size-10 rounded-xl bg-paper object-contain p-1",
					alt: ""
				})]
			}), !compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "font-display text-lg font-extrabold tracking-wider",
				children: "WAHANO"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs text-muted-foreground",
				children: "Admin panel"
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
			"aria-label": "Admin navigation",
			className: "flex-1 overflow-y-auto px-3 py-3",
			children: groups.map(({ title, links }) => {
				const expanded = compact || !hidden.includes(title);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: cn("space-y-1 pb-2", compact && "mb-2 border-b last:border-0"),
					children: [!compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-expanded": expanded,
						className: "flex w-full items-center justify-between px-3 py-2 text-[11px] font-semibold tracking-widest text-muted-foreground uppercase hover:text-paper",
						onClick: () => setHidden(expanded ? [...hidden, title] : hidden.filter((x) => x !== title)),
						children: [title, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: cn("size-4", !expanded && "-rotate-90") })]
					}), expanded && links.map(({ path: to, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to,
						"aria-label": label,
						title: compact ? label : void 0,
						onClick: close,
						className: cn("flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2", compact && "justify-center", active.link.path === to ? "bg-primary text-primary-foreground shadow-nav-active" : "text-brand-100 hover:bg-accent hover:text-paper"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
							className: "size-[18px] shrink-0",
							"aria-hidden": true
						}), !compact && label]
					}, to))]
				}, title);
			})
		})]
	});
}
function AdminSidebar({ open, onOpenChange, compact }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
		className: cn("panel-sidebar fixed inset-y-0 left-0 z-40 hidden bg-surface lg:block", compact ? "w-20" : "w-64"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { compact })
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "left",
			className: "panel-sidebar w-72 max-w-[90vw] bg-surface p-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
				className: "sr-only",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Navigation" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Admin navigation menu" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { close: () => onOpenChange(false) })]
		})
	})] });
}
function AdminHeader({ onMenuClick, compact, toggle }) {
	const path = useRouterState({ select: (s) => s.location.pathname });
	const scope = useScope();
	const dashboard = path === "/admin/dashboard";
	const page = currentPage(path);
	const action = path.startsWith("/admin/partners/") ? "Partner profile" : path.endsWith("/edit") ? "Edit" : path.endsWith("/new") ? "New" : "";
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
		className: "sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "icon",
						onClick: onMenuClick,
						className: "lg:hidden",
						"aria-label": "Open menu",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "icon",
						onClick: toggle,
						className: "hidden lg:flex",
						"aria-label": compact ? "Expand sidebar" : "Collapse sidebar",
						children: compact ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelLeftOpen, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelLeftClose, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						"aria-label": "Breadcrumb",
						className: "flex min-w-0 items-center gap-2 text-sm text-copy-500 " + (dashboard ? "xl:hidden" : ""),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/admin/dashboard",
								"aria-label": "Home",
								className: "hidden sm:block",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "hidden size-4 sm:block" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: page.group
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "hidden size-4 sm:block" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: page.link.path,
								className: "truncate font-semibold text-primary",
								children: page.link.label
							}),
							action && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4" }), action] })
						]
					})
				]
			}),
			dashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hidden min-w-0 flex-1 xl:block",
				ref: scope.setReportHeader
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				"aria-label": "Business service",
				className: "mx-2 h-10 w-[38vw] max-w-60 shrink-0 truncate rounded-lg border bg-surface px-2 text-sm font-semibold text-primary " + (dashboard ? "xl:w-40" : ""),
				value: scope.id,
				onChange: (e) => scope.choose(e.target.value),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "",
					children: "All Services"
				}), scope.services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
					value: s._id,
					children: [s.name, s.isActive ? "" : " (inactive)"]
				}, s._id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					"aria-label": "Account menu",
					variant: "ghost",
					className: "h-auto gap-3 px-2 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
							className: "bg-primary font-bold text-primary-foreground",
							children: initials
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: dashboard ? "hidden text-left 2xl:block" : "hidden text-left md:block",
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
			})] })
		]
	});
}
function AdminLayout() {
	const path = useRouterState({ select: (s) => s.location.pathname }).split("/")[2] ?? "";
	const [selected, set] = (0, import_react.useState)(() => {
		try {
			return sessionStorage.getItem("wahano.service") || "";
		} catch {
			return "";
		}
	});
	const query = useQuery({
		queryKey: ["admin-services"],
		queryFn: () => getServices(true)
	});
	const services = query.data ?? [];
	const item = services.find((s) => s._id === selected);
	const choose = (id) => {
		remember(id);
		set(id);
	};
	const [reportHeader, setReportHeader] = (0, import_react.useState)(null);
	const scope = {
		reportHeader,
		setReportHeader,
		shared: true,
		services,
		choose,
		id: item?._id ?? "",
		code: item?.code ?? "",
		name: item?.name ?? "All Services",
		refresh: () => void query.refetch()
	};
	const single = [
		"drivers",
		"about",
		"wahano-safar-suraksha-plans",
		"withdraw-requests"
	].includes(path) ? "SAFAR_SURAKSHA" : ["reviews", "review-plans"].includes(path) ? "REVIEW_RATING" : "";
	const fixed = services.find((s) => s.code === single);
	const general = ["enquiries", "agent-requests"].includes(path);
	const globalPage = [
		"users",
		"services",
		"categories",
		"business-rules",
		"education",
		"registrations"
	].includes(path);
	const incompatible = item && (general || single && single !== item.code);
	const label = globalPage ? "Global settings & records · independent of service" : general ? "Unassigned · no service link" : single ? fixed?.name ?? single : scope.name;
	const [period, setPeriod] = (0, import_react.useState)(() => rangeFor("all"));
	const [open, setOpen] = (0, import_react.useState)(false);
	const [compact, setCompact] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		try {
			setCompact(localStorage.getItem("wahano.admin.compact") === "1");
		} catch {}
		const desktop = window.matchMedia("(min-width: 64rem)");
		const close = () => setOpen(false);
		desktop.addEventListener("change", close);
		return () => desktop.removeEventListener("change", close);
	}, []);
	function toggle() {
		setCompact(!compact);
		try {
			localStorage.setItem("wahano.admin.compact", compact ? "0" : "1");
		} catch {}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scope.Provider, {
		value: scope,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen bg-canvas text-ink",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSidebar, {
				compact,
				open,
				onOpenChange: setOpen
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: compact ? "lg:ml-20" : "lg:ml-64",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminHeader, {
					compact,
					toggle,
					onMenuClick: () => setOpen(true)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "mx-auto min-w-0 max-w-[1680px] p-4 sm:p-6 xl:p-8",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SalesPeriod.Provider, {
						value: {
							period,
							setPeriod
						},
						children: [(path !== "dashboard" || query.isError) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-4 flex flex-wrap items-center gap-3 text-sm font-semibold text-copy-600",
							children: [label, query.isError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: scope.refresh,
								children: "Service list unavailable · Retry"
							})]
						}), selected && !query.data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => choose(""),
							children: "Clear service selection"
						}) : incompatible ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border bg-surface p-6",
							children: [
								"No ",
								item.name,
								" records in this section.",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									className: "underline",
									onClick: () => choose(fixed?._id ?? ""),
									children: ["Switch to ", fixed?.name ?? "All Services"]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}, globalPage ? "global" : scope.id)]
					})
				})]
			})]
		})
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
