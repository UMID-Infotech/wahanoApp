import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { I as LogOut, N as Menu, V as Landmark, ft as ChevronDown, i as Wallet, j as MessageSquareText, x as ShieldCheck, z as LayoutDashboard } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./AuthContext-DgAbQbN1.mjs";
import { t as Button } from "./button-DV03ONDP.mjs";
import { a as SheetHeader, n as SheetContent, o as SheetTitle, r as SheetDescription, t as Sheet } from "./sheet-CtdPcRvc.mjs";
import { n as ROLE_HOME, r as ROLE_LABELS, t as ROLES } from "./auth-Dkn3dxVW.mjs";
import { a as DropdownMenuItem, c as DropdownMenuTrigger, i as DropdownMenuContent, n as AvatarFallback, o as DropdownMenuLabel, r as DropdownMenu, s as DropdownMenuSeparator, t as Avatar, u as Separator } from "./separator-CDAl4OJN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AgentLayout-QNl1Z3ZS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AgentHeader({ onMenuClick }) {
	const { user, logout } = useAuth();
	const navigate = useNavigate();
	const handleLogout = async () => {
		await logout();
		await navigate({
			to: "/login",
			replace: true
		});
	};
	const initials = (user?.name ?? "AG").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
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
				children: user ? ROLE_LABELS[user.role] : "Agent"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "hidden text-sm text-muted-foreground sm:block",
				children: "Wahano Agent Panel"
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
					className: "text-destructive focus:bg-destructive/10 focus:text-destructive",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {}), "Logout"]
				})
			]
		})] })]
	});
}
function SidebarContent({ onNavigate }) {
	const { user } = useAuth();
	const showEnquiry = user?.role === ROLES.ON_ROLE_AGENT;
	const soldPlansPath = user?.role === ROLES.ON_ROLE_AGENT ? "/on-role-agent/sold-plans" : "/off-role-agent/sold-plans";
	const earningsPath = user?.role === ROLES.ON_ROLE_AGENT ? "/on-role-agent/earnings" : "/off-role-agent/earnings";
	const accountsPath = user?.role === ROLES.ON_ROLE_AGENT ? "/on-role-agent/accounts" : "/off-role-agent/accounts";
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
					children: user ? `${ROLE_LABELS[user.role]} Panel` : "Agent Panel"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "space-y-1 p-4",
				children: user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						className: "w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: ROLE_HOME[user.role],
							onClick: onNavigate,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, {}), "Dashboard"]
						})
					}),
					showEnquiry && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						className: "w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/on-role-agent/enquiries",
							onClick: onNavigate,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareText, {}), "Enquiry"]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						className: "w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: soldPlansPath,
							onClick: onNavigate,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {}), "Sold Plans"]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						className: "w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: earningsPath,
							onClick: onNavigate,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, {}), "Earnings"]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						className: "w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: accountsPath,
							onClick: onNavigate,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landmark, {}), "Accounts"]
						})
					})
				] })
			})
		]
	});
}
function AgentSidebar({ open, onOpenChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
		className: "fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-surface lg:block",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarContent, {})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "left",
			className: "w-64 gap-0 bg-surface p-0 sm:max-w-64",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
				className: "sr-only",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Navigation" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Agent navigation menu" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarContent, { onNavigate: () => onOpenChange(false) })]
		})
	})] });
}
function AgentLayout({ children }) {
	const [sidebarOpen, setSidebarOpen] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentSidebar, {
			open: sidebarOpen,
			onOpenChange: setSidebarOpen
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen lg:ml-64",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentHeader, { onMenuClick: () => setSidebarOpen(true) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "p-4 sm:p-8",
				children
			})]
		})]
	});
}
//#endregion
export { AgentLayout as t };
