import { r as __toESM } from "../_runtime.mjs";
import { n as apiRequest } from "./api-BkJV_GZD.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { c as HeadContent, d as createRouter, f as Outlet, g as Link, h as createRootRouteWithContext, j as redirect, m as createFileRoute, p as lazyRouteComponent, s as Scripts, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Route$49 } from "../_slug-B7LgDHVn.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { n as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as Route$50 } from "../_slug_.apply-DLICnY_s.mjs";
import { r as ROLE_LABELS } from "./auth-C1kPm0Sp.mjs";
import { t as AuthContext } from "./AuthContext-z4wOfcob.mjs";
import { t as Route$51 } from "./edit-ZH9hZ0FP.mjs";
import { t as Route$52 } from "./edit-D6Yktdwj.mjs";
import { t as Route$53 } from "./edit-Cyn9xOKL.mjs";
import { t as Route$54 } from "./edit-CAcMdJZH.mjs";
import { t as Route$55 } from "./edit-Cn9juYpP.mjs";
import { t as Route$56 } from "./edit-BrcS1DoK.mjs";
import { t as Route$57 } from "./new-BJ8irhnl.mjs";
import { t as Route$58 } from "./partners._id-B_lFKxUC.mjs";
import { t as Route$59 } from "./services._slug-B3Bgy2-S.mjs";
import { t as Route$60 } from "./upload-B3shrebt.mjs";
import { t as Route$61 } from "./view-DOiPLL_q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-DqwS98Dn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-B0dby5Sa.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const message = error instanceof Response ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}` : error instanceof Error ? error.message : String(error);
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message,
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var loginRequest = async (email, password) => {
	return (await apiRequest("/api/auth/login", {
		method: "POST",
		body: {
			email,
			password
		}
	})).user;
};
var loginWithMobileRequest = async (phone, password) => {
	return (await apiRequest("/api/auth/login-mobile", {
		method: "POST",
		body: {
			phone,
			password
		}
	})).user;
};
var getCurrentUser = async () => {
	return (await apiRequest("/api/auth/me")).user;
};
var logoutRequest = async () => {
	await apiRequest("/api/auth/logout", { method: "POST" });
};
function AuthProvider({ children }) {
	const [user, setUser] = (0, import_react.useState)(null);
	const [status, setStatus] = (0, import_react.useState)("loading");
	(0, import_react.useEffect)(() => {
		let active = true;
		getCurrentUser().then((currentUser) => {
			if (!active) return;
			setUser(currentUser);
			setStatus("authenticated");
		}).catch(() => {
			if (!active) return;
			setUser(null);
			setStatus("unauthenticated");
		});
		return () => {
			active = false;
		};
	}, []);
	const login = (0, import_react.useCallback)(async (email, password) => {
		const loggedInUser = await loginRequest(email, password);
		setUser(loggedInUser);
		setStatus("authenticated");
		return loggedInUser;
	}, []);
	const loginWithMobile = (0, import_react.useCallback)(async (phone, password) => {
		const loggedInUser = await loginWithMobileRequest(phone, password);
		setUser(loggedInUser);
		setStatus("authenticated");
		return loggedInUser;
	}, []);
	const logout = (0, import_react.useCallback)(async () => {
		try {
			await logoutRequest();
		} catch (error) {
			console.error("Logout error:", error);
		} finally {
			setUser(null);
			setStatus("unauthenticated");
		}
	}, []);
	const value = (0, import_react.useMemo)(() => ({
		user,
		status,
		isAuthenticated: status === "authenticated",
		login,
		loginWithMobile,
		logout
	}), [
		user,
		status,
		login,
		loginWithMobile,
		logout
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value,
		children
	});
}
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$48 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "Wahano Safar Suraksha" },
			{
				name: "description",
				content: "Wahano Safar Suraksha offers driver protection plans through a simple digital platform."
			},
			{
				name: "author",
				content: "Wahano"
			},
			{
				name: "robots",
				content: "index, follow, max-image-preview:large"
			},
			{
				property: "og:site_name",
				content: "Wahano"
			},
			{
				property: "og:title",
				content: "Wahano Safar Suraksha"
			},
			{
				property: "og:description",
				content: "Driver protection plans by Wahano Safar Suraksha."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: "Wahano Safar Suraksha"
			},
			{
				name: "twitter:description",
				content: "Driver protection plans by Wahano Safar Suraksha."
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "icon",
				href: "/favicon.ico?v=2",
				sizes: "any"
			},
			{
				rel: "icon",
				href: "/favicon.png?v=2",
				type: "image/png"
			},
			{
				rel: "apple-touch-icon",
				href: "/apple-touch-icon.png?v=2"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en-IN",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$48.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) })
	});
}
var Route$47 = createFileRoute("/")({ beforeLoad: () => {
	throw redirect({
		to: "/wahano-safar-suraksha",
		replace: true
	});
} });
var $$splitComponentImporter$46 = () => import("./admin-CJTLt5Bc.mjs");
var Route$46 = createFileRoute("/admin")({
	component: lazyRouteComponent($$splitComponentImporter$46, "component"),
	head: () => ({ meta: [{ title: "Admin | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$45 = () => import("./login-C4GSIohJ.mjs");
var Route$45 = createFileRoute("/login")({
	component: lazyRouteComponent($$splitComponentImporter$45, "component"),
	head: () => ({ meta: [{ title: "Login | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$44 = () => import("./privacy-policy-B5fDDahX.mjs");
var Route$44 = createFileRoute("/privacy-policy")({
	head: () => ({ meta: [{ title: "Privacy Policy | Wahano Safar Suraksha" }] }),
	component: lazyRouteComponent($$splitComponentImporter$44, "component")
});
var $$splitComponentImporter$43 = () => import("./admin-B_C3uoQp.mjs");
var Route$43 = createFileRoute("/admin/")({ component: lazyRouteComponent($$splitComponentImporter$43, "component") });
var $$splitComponentImporter$42 = () => import("./about-DDLm5ScF.mjs");
var Route$42 = createFileRoute("/admin/about")({ component: lazyRouteComponent($$splitComponentImporter$42, "component") });
var $$splitComponentImporter$41 = () => import("./agent-requests-Ckud8cMU.mjs");
var Route$41 = createFileRoute("/admin/agent-requests")({ component: lazyRouteComponent($$splitComponentImporter$41, "component") });
var $$splitComponentImporter$40 = () => import("./banners-uRUBidQk.mjs");
var Route$40 = createFileRoute("/admin/banners")({ component: lazyRouteComponent($$splitComponentImporter$40, "component") });
var $$splitComponentImporter$39 = () => import("./business-rules-B2ATXJ4Q.mjs");
var Route$39 = createFileRoute("/admin/business-rules")({ component: lazyRouteComponent($$splitComponentImporter$39, "component") });
var $$splitComponentImporter$38 = () => import("./categories-DglhhzKs.mjs");
var Route$38 = createFileRoute("/admin/categories")({ component: lazyRouteComponent($$splitComponentImporter$38, "component") });
var $$splitComponentImporter$37 = () => import("./coupon-usage-C6qzlzqm.mjs");
var Route$37 = createFileRoute("/admin/coupon-usage")({ component: lazyRouteComponent($$splitComponentImporter$37, "component") });
var $$splitComponentImporter$36 = () => import("./dashboard-BT2vOKss.mjs");
var Route$36 = createFileRoute("/admin/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$36, "component") });
var $$splitComponentImporter$35 = () => import("./enquiries-CoUOe5-7.mjs");
var Route$35 = createFileRoute("/admin/enquiries")({ component: lazyRouteComponent($$splitComponentImporter$35, "component") });
var $$splitComponentImporter$34 = () => import("./franchises-CUTSizsD.mjs");
var Route$34 = createFileRoute("/admin/franchises")({ component: lazyRouteComponent($$splitComponentImporter$34, "component") });
var $$splitComponentImporter$33 = () => import("./instructions-DU8802cR.mjs");
var Route$33 = createFileRoute("/admin/instructions")({ component: lazyRouteComponent($$splitComponentImporter$33, "component") });
var $$splitComponentImporter$32 = () => import("./partner-commissions-CBIdMiAf.mjs");
var Route$32 = createFileRoute("/admin/partner-commissions")({ component: lazyRouteComponent($$splitComponentImporter$32, "component") });
var $$splitComponentImporter$31 = () => import("./registrations-BeEUqqTi.mjs");
var Route$31 = createFileRoute("/admin/registrations")({ component: lazyRouteComponent($$splitComponentImporter$31, "component") });
var $$splitComponentImporter$30 = () => import("./services-8q5lmCE0.mjs");
var Route$30 = createFileRoute("/admin/services")({ component: lazyRouteComponent($$splitComponentImporter$30, "component") });
var $$splitComponentImporter$29 = () => import("./terms-DjqdXUkI.mjs");
var Route$29 = createFileRoute("/admin/terms")({ component: lazyRouteComponent($$splitComponentImporter$29, "component") });
var $$splitComponentImporter$28 = () => import("./withdraw-requests-Bxrazzvf.mjs");
var Route$28 = createFileRoute("/admin/withdraw-requests")({ component: lazyRouteComponent($$splitComponentImporter$28, "component") });
var $$splitComponentImporter$27 = () => import("./dashboard-Dhq0V3Kp.mjs");
var Route$27 = createFileRoute("/driver/dashboard")({
	component: lazyRouteComponent($$splitComponentImporter$27, "component"),
	head: () => ({ meta: [{ title: "Driver Dashboard | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$26 = () => import("./documents-CvXeWYHW.mjs");
var Route$26 = createFileRoute("/driver/documents")({
	component: lazyRouteComponent($$splitComponentImporter$26, "component"),
	head: () => ({ meta: [{ title: "View Doc | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$25 = () => import("./plans-C_66iITT.mjs");
var Route$25 = createFileRoute("/driver/plans")({
	component: lazyRouteComponent($$splitComponentImporter$25, "component"),
	head: () => ({ meta: [{ title: "Plans | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$24 = () => import("./accounts-Cb9DY1-a.mjs");
var Route$24 = createFileRoute("/off-role-agent/accounts")({
	component: lazyRouteComponent($$splitComponentImporter$24, "component"),
	head: () => ({ meta: [{ title: "Accounts | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$23 = () => import("./dashboard-BTTUPLCa.mjs");
var Route$23 = createFileRoute("/off-role-agent/dashboard")({
	component: lazyRouteComponent($$splitComponentImporter$23, "component"),
	head: () => ({ meta: [{ title: `${ROLE_LABELS.off_role_agent} Dashboard | Wahano Safar Suraksha` }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$22 = () => import("./earnings-A2Lk7D4J.mjs");
var Route$22 = createFileRoute("/off-role-agent/earnings")({
	component: lazyRouteComponent($$splitComponentImporter$22, "component"),
	head: () => ({ meta: [{ title: "Earnings | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$21 = () => import("./enquiries-Cw0jXaJ_.mjs");
var Route$21 = createFileRoute("/off-role-agent/enquiries")({
	component: lazyRouteComponent($$splitComponentImporter$21, "component"),
	head: () => ({ meta: [{ title: "Enquiry | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$20 = () => import("./sold-plans-CjMQhU19.mjs");
var Route$20 = createFileRoute("/off-role-agent/sold-plans")({
	component: lazyRouteComponent($$splitComponentImporter$20, "component"),
	head: () => ({ meta: [{ title: "Sold Plans | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$19 = () => import("./accounts-CCZJQeb2.mjs");
var Route$19 = createFileRoute("/on-role-agent/accounts")({
	component: lazyRouteComponent($$splitComponentImporter$19, "component"),
	head: () => ({ meta: [{ title: "Accounts | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$18 = () => import("./dashboard-DAB6BV7v.mjs");
var Route$18 = createFileRoute("/on-role-agent/dashboard")({
	component: lazyRouteComponent($$splitComponentImporter$18, "component"),
	head: () => ({ meta: [{ title: "On-Role Agent Dashboard | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$17 = () => import("./earnings-CBm5uoL4.mjs");
var Route$17 = createFileRoute("/on-role-agent/earnings")({
	component: lazyRouteComponent($$splitComponentImporter$17, "component"),
	head: () => ({ meta: [{ title: "Earnings | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$16 = () => import("./enquiries-BBSdIJrW.mjs");
var Route$16 = createFileRoute("/on-role-agent/enquiries")({
	component: lazyRouteComponent($$splitComponentImporter$16, "component"),
	head: () => ({ meta: [{ title: "Enquiry | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$15 = () => import("./sold-plans-C7rzh16R.mjs");
var Route$15 = createFileRoute("/on-role-agent/sold-plans")({
	component: lazyRouteComponent($$splitComponentImporter$15, "component"),
	head: () => ({ meta: [{ title: "Sold Plans | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$14 = () => import("./wahano-safar-suraksha-Si2sw6bV.mjs");
var Route$14 = createFileRoute("/wahano-safar-suraksha/")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("./agent-login-UvpYi09E.mjs");
var Route$13 = createFileRoute("/wahano-safar-suraksha/agent-login")({
	component: lazyRouteComponent($$splitComponentImporter$13, "component"),
	head: () => ({ meta: [{ title: "Agent & Driver Login | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$12 = () => import("./become-agent-DLrUWRzu.mjs");
var Route$12 = createFileRoute("/wahano-safar-suraksha/become-agent")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("./profile-CG9SvihQ.mjs");
var Route$11 = createFileRoute("/wahano-safar-suraksha/profile")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./agents-lXzdIa6j.mjs");
var Route$10 = createFileRoute("/admin/agents/")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./coupons-DXvuMI0O.mjs");
var Route$9 = createFileRoute("/admin/coupons/")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./new-D7KmQZAa.mjs");
var Route$8 = createFileRoute("/admin/coupons/new")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./drivers-DqpKQwH4.mjs");
var Route$7 = createFileRoute("/admin/drivers/")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./education-BK31gage.mjs");
var Route$6 = createFileRoute("/admin/education/")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./new-CkRDzFv_.mjs");
var Route$5 = createFileRoute("/admin/education/new")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./faqs-DwujKWC1.mjs");
var Route$4 = createFileRoute("/admin/faqs/")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./new-pZKUKCqT.mjs");
var Route$3 = createFileRoute("/admin/faqs/new")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./users-DGFxG79y.mjs");
var Route$2 = createFileRoute("/admin/users/")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./wahano-safar-suraksha-plans-DC0WKSji.mjs");
var Route$1 = createFileRoute("/admin/wahano-safar-suraksha-plans/")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./new-BYQtvsNa.mjs");
var Route = createFileRoute("/admin/wahano-safar-suraksha-plans/new")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var IndexRoute = Route$47.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$48
});
var SlugRoute = Route$49.update({
	id: "/$slug",
	path: "/$slug",
	getParentRoute: () => Route$48
});
var AdminRoute = Route$46.update({
	id: "/admin",
	path: "/admin",
	getParentRoute: () => Route$48
});
var LoginRoute = Route$45.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$48
});
var PrivacyPolicyRoute = Route$44.update({
	id: "/privacy-policy",
	path: "/privacy-policy",
	getParentRoute: () => Route$48
});
var SlugApplyRoute = Route$50.update({
	id: "/$slug_/apply",
	path: "/$slug/apply",
	getParentRoute: () => Route$48
});
var AdminIndexRoute = Route$43.update({
	id: "/",
	path: "/",
	getParentRoute: () => AdminRoute
});
var AdminAboutRoute = Route$42.update({
	id: "/about",
	path: "/about",
	getParentRoute: () => AdminRoute
});
var AdminAgentRequestsRoute = Route$41.update({
	id: "/agent-requests",
	path: "/agent-requests",
	getParentRoute: () => AdminRoute
});
var AdminBannersRoute = Route$40.update({
	id: "/banners",
	path: "/banners",
	getParentRoute: () => AdminRoute
});
var AdminBusinessRulesRoute = Route$39.update({
	id: "/business-rules",
	path: "/business-rules",
	getParentRoute: () => AdminRoute
});
var AdminCategoriesRoute = Route$38.update({
	id: "/categories",
	path: "/categories",
	getParentRoute: () => AdminRoute
});
var AdminCouponUsageRoute = Route$37.update({
	id: "/coupon-usage",
	path: "/coupon-usage",
	getParentRoute: () => AdminRoute
});
var AdminDashboardRoute = Route$36.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AdminRoute
});
var AdminEnquiriesRoute = Route$35.update({
	id: "/enquiries",
	path: "/enquiries",
	getParentRoute: () => AdminRoute
});
var AdminFranchisesRoute = Route$34.update({
	id: "/franchises",
	path: "/franchises",
	getParentRoute: () => AdminRoute
});
var AdminInstructionsRoute = Route$33.update({
	id: "/instructions",
	path: "/instructions",
	getParentRoute: () => AdminRoute
});
var AdminPartnerCommissionsRoute = Route$32.update({
	id: "/partner-commissions",
	path: "/partner-commissions",
	getParentRoute: () => AdminRoute
});
var AdminRegistrationsRoute = Route$31.update({
	id: "/registrations",
	path: "/registrations",
	getParentRoute: () => AdminRoute
});
var AdminServicesRoute = Route$30.update({
	id: "/services",
	path: "/services",
	getParentRoute: () => AdminRoute
});
var AdminTermsRoute = Route$29.update({
	id: "/terms",
	path: "/terms",
	getParentRoute: () => AdminRoute
});
var AdminWithdrawRequestsRoute = Route$28.update({
	id: "/withdraw-requests",
	path: "/withdraw-requests",
	getParentRoute: () => AdminRoute
});
var DriverDashboardRoute = Route$27.update({
	id: "/driver/dashboard",
	path: "/driver/dashboard",
	getParentRoute: () => Route$48
});
var DriverDocumentsRoute = Route$26.update({
	id: "/driver/documents",
	path: "/driver/documents",
	getParentRoute: () => Route$48
});
var DriverPlansRoute = Route$25.update({
	id: "/driver/plans",
	path: "/driver/plans",
	getParentRoute: () => Route$48
});
var OffRoleAgentAccountsRoute = Route$24.update({
	id: "/off-role-agent/accounts",
	path: "/off-role-agent/accounts",
	getParentRoute: () => Route$48
});
var OffRoleAgentDashboardRoute = Route$23.update({
	id: "/off-role-agent/dashboard",
	path: "/off-role-agent/dashboard",
	getParentRoute: () => Route$48
});
var OffRoleAgentEarningsRoute = Route$22.update({
	id: "/off-role-agent/earnings",
	path: "/off-role-agent/earnings",
	getParentRoute: () => Route$48
});
var OffRoleAgentEnquiriesRoute = Route$21.update({
	id: "/off-role-agent/enquiries",
	path: "/off-role-agent/enquiries",
	getParentRoute: () => Route$48
});
var OffRoleAgentSoldPlansRoute = Route$20.update({
	id: "/off-role-agent/sold-plans",
	path: "/off-role-agent/sold-plans",
	getParentRoute: () => Route$48
});
var OnRoleAgentAccountsRoute = Route$19.update({
	id: "/on-role-agent/accounts",
	path: "/on-role-agent/accounts",
	getParentRoute: () => Route$48
});
var OnRoleAgentDashboardRoute = Route$18.update({
	id: "/on-role-agent/dashboard",
	path: "/on-role-agent/dashboard",
	getParentRoute: () => Route$48
});
var OnRoleAgentEarningsRoute = Route$17.update({
	id: "/on-role-agent/earnings",
	path: "/on-role-agent/earnings",
	getParentRoute: () => Route$48
});
var OnRoleAgentEnquiriesRoute = Route$16.update({
	id: "/on-role-agent/enquiries",
	path: "/on-role-agent/enquiries",
	getParentRoute: () => Route$48
});
var OnRoleAgentSoldPlansRoute = Route$15.update({
	id: "/on-role-agent/sold-plans",
	path: "/on-role-agent/sold-plans",
	getParentRoute: () => Route$48
});
var ServicesSlugRoute = Route$59.update({
	id: "/services/$slug",
	path: "/services/$slug",
	getParentRoute: () => Route$48
});
var WahanoSafarSurakshaIndexRoute = Route$14.update({
	id: "/wahano-safar-suraksha/",
	path: "/wahano-safar-suraksha/",
	getParentRoute: () => Route$48
});
var WahanoSafarSurakshaAgentLoginRoute = Route$13.update({
	id: "/wahano-safar-suraksha/agent-login",
	path: "/wahano-safar-suraksha/agent-login",
	getParentRoute: () => Route$48
});
var WahanoSafarSurakshaBecomeAgentRoute = Route$12.update({
	id: "/wahano-safar-suraksha/become-agent",
	path: "/wahano-safar-suraksha/become-agent",
	getParentRoute: () => Route$48
});
var WahanoSafarSurakshaProfileRoute = Route$11.update({
	id: "/wahano-safar-suraksha/profile",
	path: "/wahano-safar-suraksha/profile",
	getParentRoute: () => Route$48
});
var AdminAgentsIndexRoute = Route$10.update({
	id: "/agents/",
	path: "/agents/",
	getParentRoute: () => AdminRoute
});
var AdminAgentsNewRoute = Route$57.update({
	id: "/agents/new",
	path: "/agents/new",
	getParentRoute: () => AdminRoute
});
var AdminCouponsIndexRoute = Route$9.update({
	id: "/coupons/",
	path: "/coupons/",
	getParentRoute: () => AdminRoute
});
var AdminCouponsNewRoute = Route$8.update({
	id: "/coupons/new",
	path: "/coupons/new",
	getParentRoute: () => AdminRoute
});
var AdminDriversIndexRoute = Route$7.update({
	id: "/drivers/",
	path: "/drivers/",
	getParentRoute: () => AdminRoute
});
var AdminEducationIndexRoute = Route$6.update({
	id: "/education/",
	path: "/education/",
	getParentRoute: () => AdminRoute
});
var AdminEducationNewRoute = Route$5.update({
	id: "/education/new",
	path: "/education/new",
	getParentRoute: () => AdminRoute
});
var AdminFaqsIndexRoute = Route$4.update({
	id: "/faqs/",
	path: "/faqs/",
	getParentRoute: () => AdminRoute
});
var AdminFaqsNewRoute = Route$3.update({
	id: "/faqs/new",
	path: "/faqs/new",
	getParentRoute: () => AdminRoute
});
var AdminPartnersIdRoute = Route$58.update({
	id: "/partners/$id",
	path: "/partners/$id",
	getParentRoute: () => AdminRoute
});
var AdminUsersIndexRoute = Route$2.update({
	id: "/users/",
	path: "/users/",
	getParentRoute: () => AdminRoute
});
var AdminWahanoSafarSurakshaPlansIndexRoute = Route$1.update({
	id: "/wahano-safar-suraksha-plans/",
	path: "/wahano-safar-suraksha-plans/",
	getParentRoute: () => AdminRoute
});
var AdminRouteChildren = {
	AdminAboutRoute,
	AdminAgentRequestsRoute,
	AdminBannersRoute,
	AdminBusinessRulesRoute,
	AdminCategoriesRoute,
	AdminCouponUsageRoute,
	AdminDashboardRoute,
	AdminEnquiriesRoute,
	AdminFranchisesRoute,
	AdminInstructionsRoute,
	AdminPartnerCommissionsRoute,
	AdminRegistrationsRoute,
	AdminServicesRoute,
	AdminTermsRoute,
	AdminWithdrawRequestsRoute,
	AdminIndexRoute,
	AdminAgentsNewRoute,
	AdminCouponsNewRoute,
	AdminEducationNewRoute,
	AdminFaqsNewRoute,
	AdminPartnersIdRoute,
	AdminWahanoSafarSurakshaPlansNewRoute: Route.update({
		id: "/wahano-safar-suraksha-plans/new",
		path: "/wahano-safar-suraksha-plans/new",
		getParentRoute: () => AdminRoute
	}),
	AdminAgentsIndexRoute,
	AdminCouponsIndexRoute,
	AdminDriversIndexRoute,
	AdminEducationIndexRoute,
	AdminFaqsIndexRoute,
	AdminUsersIndexRoute,
	AdminWahanoSafarSurakshaPlansIndexRoute,
	AdminAgentsIdEditRoute: Route$56.update({
		id: "/agents/$id/edit",
		path: "/agents/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminCouponsIdEditRoute: Route$54.update({
		id: "/coupons/$id/edit",
		path: "/coupons/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminDriversIdUploadRoute: Route$60.update({
		id: "/drivers/$id/upload",
		path: "/drivers/$id/upload",
		getParentRoute: () => AdminRoute
	}),
	AdminDriversIdViewRoute: Route$61.update({
		id: "/drivers/$id/view",
		path: "/drivers/$id/view",
		getParentRoute: () => AdminRoute
	}),
	AdminEducationIdEditRoute: Route$53.update({
		id: "/education/$id/edit",
		path: "/education/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminFaqsIdEditRoute: Route$55.update({
		id: "/faqs/$id/edit",
		path: "/faqs/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminUsersIdEditRoute: Route$51.update({
		id: "/users/$id/edit",
		path: "/users/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminWahanoSafarSurakshaPlansIdEditRoute: Route$52.update({
		id: "/wahano-safar-suraksha-plans/$id/edit",
		path: "/wahano-safar-suraksha-plans/$id/edit",
		getParentRoute: () => AdminRoute
	})
};
var rootRouteChildren = {
	IndexRoute,
	SlugRoute,
	AdminRoute: AdminRoute._addFileChildren(AdminRouteChildren),
	LoginRoute,
	PrivacyPolicyRoute,
	SlugApplyRoute,
	DriverDashboardRoute,
	DriverDocumentsRoute,
	DriverPlansRoute,
	OffRoleAgentAccountsRoute,
	OffRoleAgentDashboardRoute,
	OffRoleAgentEarningsRoute,
	OffRoleAgentEnquiriesRoute,
	OffRoleAgentSoldPlansRoute,
	OnRoleAgentAccountsRoute,
	OnRoleAgentDashboardRoute,
	OnRoleAgentEarningsRoute,
	OnRoleAgentEnquiriesRoute,
	OnRoleAgentSoldPlansRoute,
	ServicesSlugRoute,
	WahanoSafarSurakshaAgentLoginRoute,
	WahanoSafarSurakshaBecomeAgentRoute,
	WahanoSafarSurakshaProfileRoute,
	WahanoSafarSurakshaIndexRoute
};
var routeTree = Route$48._addFileChildren(rootRouteChildren)._addFileTypes();
var PUBLIC_LOGIN_PATH = "/wahano-safar-suraksha/login";
var INTERNAL_LOGIN_PATH = "/login";
var PUBLIC_HOME_PATH = "/";
var INTERNAL_HOME_PATH = "/wahano-safar-suraksha";
var stripTrailingSlash = (pathname) => pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0,
		rewrite: {
			input: ({ url }) => {
				const path = stripTrailingSlash(url.pathname);
				if (path === PUBLIC_LOGIN_PATH) url.pathname = INTERNAL_LOGIN_PATH;
				else if (path === PUBLIC_HOME_PATH) url.pathname = INTERNAL_HOME_PATH;
				return url;
			},
			output: ({ url }) => {
				const path = stripTrailingSlash(url.pathname);
				if (path === INTERNAL_LOGIN_PATH) url.pathname = PUBLIC_LOGIN_PATH;
				else if (path === INTERNAL_HOME_PATH) url.pathname = PUBLIC_HOME_PATH;
				return url;
			}
		}
	});
};
//#endregion
export { getRouter };
