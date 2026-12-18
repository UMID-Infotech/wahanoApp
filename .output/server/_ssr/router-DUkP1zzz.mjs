import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { c as HeadContent, d as createRouter, f as Outlet, g as Link, h as createRootRouteWithContext, m as createFileRoute, p as lazyRouteComponent, s as Scripts, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Route$63 } from "../_slug-DzE6vAGD.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as AuthContext } from "./AuthContext-z4wOfcob.mjs";
import { t as Route$64 } from "../_slug_.apply-zgNdiHgX.mjs";
import { r as ROLE_LABELS } from "./auth-BUnA4EVc.mjs";
import { t as Route$65 } from "./coupon-usage-DRB_zEhg.mjs";
import { t as Route$66 } from "./edit-OB3DPKSE.mjs";
import { t as Route$67 } from "./edit-B4CFvuVb.mjs";
import { t as Route$68 } from "./edit-NF2p2RxI.mjs";
import { t as Route$69 } from "./edit-BEuNcPi3.mjs";
import { t as Route$70 } from "./edit-ChVMp_ff.mjs";
import { t as Route$71 } from "./edit-BpLt5T5J.mjs";
import { t as Route$72 } from "./new-DuDxvqjw.mjs";
import { t as Route$73 } from "./partners._id-B2ODzpfh.mjs";
import { t as Route$74 } from "./services._slug-CAJtenv1.mjs";
import { t as Route$75 } from "./upload-DXj1hxw5.mjs";
import { t as Route$76 } from "./view-rYscxQtP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-DUkP1zzz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-BCQ7uKZd.css";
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
		try {
			sessionStorage.removeItem("wahano.service");
		} catch {}
		setUser(loggedInUser);
		setStatus("authenticated");
		return loggedInUser;
	}, []);
	const loginWithMobile = (0, import_react.useCallback)(async (phone, password) => {
		const loggedInUser = await loginWithMobileRequest(phone, password);
		try {
			sessionStorage.removeItem("wahano.service");
		} catch {}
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
var Route$62 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "WAHANO" },
			{
				name: "description",
				content: "Explore WAHANO driver services."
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
				content: "WAHANO"
			},
			{
				property: "og:description",
				content: "Explore WAHANO driver services."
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
				content: "WAHANO"
			},
			{
				name: "twitter:description",
				content: "Explore WAHANO driver services."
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
	const { queryClient } = Route$62.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) })
	});
}
function safarHead() {
	const title = "Wahano Safar Suraksha";
	const content = "Driver protection plans by Wahano Safar Suraksha.";
	return { meta: [
		{ title },
		{
			name: "description",
			content
		},
		{
			property: "og:title",
			content: title
		},
		{
			property: "og:description",
			content
		},
		{
			name: "twitter:title",
			content: title
		},
		{
			name: "twitter:description",
			content
		}
	] };
}
var $$splitComponentImporter$61 = () => import("./routes-_O9TX86y.mjs");
var Route$61 = createFileRoute("/")({
	component: lazyRouteComponent($$splitComponentImporter$61, "component"),
	head: safarHead
});
var $$splitComponentImporter$60 = () => import("./admin-3qTJOjze.mjs");
var Route$60 = createFileRoute("/admin")({
	component: lazyRouteComponent($$splitComponentImporter$60, "component"),
	head: () => ({ meta: [{ title: "Admin | WAHANO" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$59 = () => import("./forgot-password-CUwtQ6DX.mjs");
var Route$59 = createFileRoute("/forgot-password")({
	component: lazyRouteComponent($$splitComponentImporter$59, "component"),
	head: () => ({ meta: [
		{ title: "Admin password recovery | WAHANO" },
		{
			name: "robots",
			content: "noindex, nofollow"
		},
		{
			name: "referrer",
			content: "no-referrer"
		}
	] })
});
var $$splitComponentImporter$58 = () => import("./login-Dzg35aJP.mjs");
var Route$58 = createFileRoute("/login")({
	component: lazyRouteComponent($$splitComponentImporter$58, "component"),
	head: () => ({ meta: [{ title: "Login | WAHANO" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$57 = () => import("./privacy-policy-DIIzd4Ee.mjs");
var Route$57 = createFileRoute("/privacy-policy")({
	head: () => ({ meta: [{ title: "Privacy Policy | Wahano Safar Suraksha" }] }),
	component: lazyRouteComponent($$splitComponentImporter$57, "component")
});
var $$splitComponentImporter$56 = () => import("./reset-password-Bs6iZ8S5.mjs");
var Route$56 = createFileRoute("/reset-password")({
	component: lazyRouteComponent($$splitComponentImporter$56, "component"),
	head: () => ({ meta: [
		{ title: "Admin password recovery | WAHANO" },
		{
			name: "robots",
			content: "noindex, nofollow"
		},
		{
			name: "referrer",
			content: "no-referrer"
		}
	] })
});
var $$splitComponentImporter$55 = () => import("./review-desk-Ctqj4Mv7.mjs");
var Route$55 = createFileRoute("/review-desk")({ component: lazyRouteComponent($$splitComponentImporter$55, "component") });
var $$splitComponentImporter$54 = () => import("./ride-feedback-CbvcmjLA.mjs");
var Route$54 = createFileRoute("/ride-feedback")({
	component: lazyRouteComponent($$splitComponentImporter$54, "component"),
	head: () => ({ meta: [
		{ title: "Rate your ride | Wahano" },
		{
			name: "robots",
			content: "noindex,nofollow"
		},
		{
			name: "referrer",
			content: "no-referrer"
		}
	] })
});
var $$splitComponentImporter$53 = () => import("./admin-B_C3uoQp.mjs");
var Route$53 = createFileRoute("/admin/")({ component: lazyRouteComponent($$splitComponentImporter$53, "component") });
var $$splitComponentImporter$52 = () => import("./about-vXFc9WeB.mjs");
var Route$52 = createFileRoute("/admin/about")({ component: lazyRouteComponent($$splitComponentImporter$52, "component") });
var $$splitComponentImporter$51 = () => import("./agent-requests-DeS1Ghdh.mjs");
var Route$51 = createFileRoute("/admin/agent-requests")({ component: lazyRouteComponent($$splitComponentImporter$51, "component") });
var $$splitComponentImporter$50 = () => import("./banners-C5Ud2SU1.mjs");
var Route$50 = createFileRoute("/admin/banners")({ component: lazyRouteComponent($$splitComponentImporter$50, "component") });
var $$splitComponentImporter$49 = () => import("./business-rules-DYnrKSLJ.mjs");
var Route$49 = createFileRoute("/admin/business-rules")({ component: lazyRouteComponent($$splitComponentImporter$49, "component") });
var $$splitComponentImporter$48 = () => import("./categories-DSVw2Z0H.mjs");
var Route$48 = createFileRoute("/admin/categories")({ component: lazyRouteComponent($$splitComponentImporter$48, "component") });
var $$splitComponentImporter$47 = () => import("./complaints-d7oeRY4F.mjs");
var Route$47 = createFileRoute("/admin/complaints")({ component: lazyRouteComponent($$splitComponentImporter$47, "component") });
var $$splitComponentImporter$46 = () => import("./dashboard-BKXSgOBP.mjs");
var Route$46 = createFileRoute("/admin/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$46, "component") });
var $$splitComponentImporter$45 = () => import("./driver-directory-YpYj1HVz.mjs");
var Route$45 = createFileRoute("/admin/driver-directory")({ component: lazyRouteComponent($$splitComponentImporter$45, "component") });
var $$splitComponentImporter$44 = () => import("./enquiries-I3mNKVqk.mjs");
var Route$44 = createFileRoute("/admin/enquiries")({ component: lazyRouteComponent($$splitComponentImporter$44, "component") });
var $$splitComponentImporter$43 = () => import("./franchises-Dgqkf4Mr.mjs");
var Route$43 = createFileRoute("/admin/franchises")({ component: lazyRouteComponent($$splitComponentImporter$43, "component") });
var $$splitComponentImporter$42 = () => import("./instructions-Djx8a7qR.mjs");
var Route$42 = createFileRoute("/admin/instructions")({ component: lazyRouteComponent($$splitComponentImporter$42, "component") });
var $$splitComponentImporter$41 = () => import("./partner-commissions-CBV_FBNd.mjs");
var Route$41 = createFileRoute("/admin/partner-commissions")({ component: lazyRouteComponent($$splitComponentImporter$41, "component") });
var $$splitComponentImporter$40 = () => import("./payments-bFfgPCPd.mjs");
var Route$40 = createFileRoute("/admin/payments")({ component: lazyRouteComponent($$splitComponentImporter$40, "component") });
var $$splitComponentImporter$39 = () => import("./registrations-DDw9Ys8c.mjs");
var Route$39 = createFileRoute("/admin/registrations")({ component: lazyRouteComponent($$splitComponentImporter$39, "component") });
var $$splitComponentImporter$38 = () => import("./review-plans-BbrQd-NA.mjs");
var Route$38 = createFileRoute("/admin/review-plans")({ component: lazyRouteComponent($$splitComponentImporter$38, "component") });
var $$splitComponentImporter$37 = () => import("./reviews-B0plrrJN.mjs");
var Route$37 = createFileRoute("/admin/reviews")({ component: lazyRouteComponent($$splitComponentImporter$37, "component") });
var $$splitComponentImporter$36 = () => import("./services-UuxVGQ0t.mjs");
var Route$36 = createFileRoute("/admin/services")({ component: lazyRouteComponent($$splitComponentImporter$36, "component") });
var $$splitComponentImporter$35 = () => import("./terms-DoIvE1pJ.mjs");
var Route$35 = createFileRoute("/admin/terms")({ component: lazyRouteComponent($$splitComponentImporter$35, "component") });
var $$splitComponentImporter$34 = () => import("./tutorials-BBng90cV.mjs");
var Route$34 = createFileRoute("/admin/tutorials")({ component: lazyRouteComponent($$splitComponentImporter$34, "component") });
var $$splitComponentImporter$33 = () => import("./wallets-CXBMH8H2.mjs");
var Route$33 = createFileRoute("/admin/wallets")({ component: lazyRouteComponent($$splitComponentImporter$33, "component") });
var $$splitComponentImporter$32 = () => import("./withdraw-requests-BZLb8ldG.mjs");
var Route$32 = createFileRoute("/admin/withdraw-requests")({ component: lazyRouteComponent($$splitComponentImporter$32, "component") });
var $$splitComponentImporter$31 = () => import("./dashboard-DMbIe9Ft.mjs");
var Route$31 = createFileRoute("/driver/dashboard")({
	component: lazyRouteComponent($$splitComponentImporter$31, "component"),
	head: () => ({ meta: [{ title: "Driver Dashboard | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$30 = () => import("./documents-DISoM5Dh.mjs");
var Route$30 = createFileRoute("/driver/documents")({
	component: lazyRouteComponent($$splitComponentImporter$30, "component"),
	head: () => ({ meta: [{ title: "View Doc | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$29 = () => import("./plans-Nhi_4aT2.mjs");
var Route$29 = createFileRoute("/driver/plans")({
	component: lazyRouteComponent($$splitComponentImporter$29, "component"),
	head: () => ({ meta: [{ title: "Plans | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$28 = () => import("./rides-bG1LZPJX.mjs");
var Route$28 = createFileRoute("/driver/rides")({ component: lazyRouteComponent($$splitComponentImporter$28, "component") });
var $$splitComponentImporter$27 = () => import("./subscriptions-COw15is2.mjs");
var Route$27 = createFileRoute("/driver/subscriptions")({ component: lazyRouteComponent($$splitComponentImporter$27, "component") });
var $$splitComponentImporter$26 = () => import("./verification-CJMjO7tf.mjs");
var Route$26 = createFileRoute("/driver/verification")({ component: lazyRouteComponent($$splitComponentImporter$26, "component") });
var $$splitComponentImporter$25 = () => import("./wallet-DK_h-4jS.mjs");
var Route$25 = createFileRoute("/driver/wallet")({ component: lazyRouteComponent($$splitComponentImporter$25, "component") });
var $$splitComponentImporter$24 = () => import("./accounts-C-rDZ_P9.mjs");
var Route$24 = createFileRoute("/off-role-agent/accounts")({
	component: lazyRouteComponent($$splitComponentImporter$24, "component"),
	head: () => ({ meta: [{ title: "Accounts | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$23 = () => import("./dashboard-iA14NDGi.mjs");
var Route$23 = createFileRoute("/off-role-agent/dashboard")({
	component: lazyRouteComponent($$splitComponentImporter$23, "component"),
	head: () => ({ meta: [{ title: `${ROLE_LABELS.off_role_agent} Dashboard | Wahano Safar Suraksha` }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$22 = () => import("./earnings-Bh0SPDTD.mjs");
var Route$22 = createFileRoute("/off-role-agent/earnings")({
	component: lazyRouteComponent($$splitComponentImporter$22, "component"),
	head: () => ({ meta: [{ title: "Earnings | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$21 = () => import("./enquiries-ClAPw4bC.mjs");
var Route$21 = createFileRoute("/off-role-agent/enquiries")({
	component: lazyRouteComponent($$splitComponentImporter$21, "component"),
	head: () => ({ meta: [{ title: "Enquiry | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$20 = () => import("./sold-plans-Y2K_x2Bm.mjs");
var Route$20 = createFileRoute("/off-role-agent/sold-plans")({
	component: lazyRouteComponent($$splitComponentImporter$20, "component"),
	head: () => ({ meta: [{ title: "Sold Plans | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$19 = () => import("./accounts-C-23DQfd.mjs");
var Route$19 = createFileRoute("/on-role-agent/accounts")({
	component: lazyRouteComponent($$splitComponentImporter$19, "component"),
	head: () => ({ meta: [{ title: "Accounts | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$18 = () => import("./dashboard-CALxQKzm.mjs");
var Route$18 = createFileRoute("/on-role-agent/dashboard")({
	component: lazyRouteComponent($$splitComponentImporter$18, "component"),
	head: () => ({ meta: [{ title: "On-Role Agent Dashboard | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$17 = () => import("./earnings-BHbdDmKu.mjs");
var Route$17 = createFileRoute("/on-role-agent/earnings")({
	component: lazyRouteComponent($$splitComponentImporter$17, "component"),
	head: () => ({ meta: [{ title: "Earnings | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$16 = () => import("./enquiries-Zbi3pJ-S.mjs");
var Route$16 = createFileRoute("/on-role-agent/enquiries")({
	component: lazyRouteComponent($$splitComponentImporter$16, "component"),
	head: () => ({ meta: [{ title: "Enquiry | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$15 = () => import("./sold-plans-kroTnbE1.mjs");
var Route$15 = createFileRoute("/on-role-agent/sold-plans")({
	component: lazyRouteComponent($$splitComponentImporter$15, "component"),
	head: () => ({ meta: [{ title: "Sold Plans | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$14 = () => import("./wahano-safar-suraksha-Duk9hveK.mjs");
var Route$14 = createFileRoute("/wahano-safar-suraksha/")({
	component: lazyRouteComponent($$splitComponentImporter$14, "component"),
	head: safarHead
});
var $$splitComponentImporter$13 = () => import("./agent-login-C8KIuper.mjs");
var Route$13 = createFileRoute("/wahano-safar-suraksha/agent-login")({
	component: lazyRouteComponent($$splitComponentImporter$13, "component"),
	head: () => ({ meta: [{ title: "Agent & Driver Login | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$12 = () => import("./become-agent-CwJ1q58u.mjs");
var Route$12 = createFileRoute("/wahano-safar-suraksha/become-agent")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("./profile-67nds1ZQ.mjs");
var Route$11 = createFileRoute("/wahano-safar-suraksha/profile")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./agents-UiYVPpXT.mjs");
var Route$10 = createFileRoute("/admin/agents/")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./coupons-CV61JKlX.mjs");
var Route$9 = createFileRoute("/admin/coupons/")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./new-C_fFt-b3.mjs");
var Route$8 = createFileRoute("/admin/coupons/new")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./drivers-DqzR8X7I.mjs");
var Route$7 = createFileRoute("/admin/drivers/")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./education-CJarAHla.mjs");
var Route$6 = createFileRoute("/admin/education/")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./new-6mrFluBI.mjs");
var Route$5 = createFileRoute("/admin/education/new")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./faqs-CkDoH0LB.mjs");
var Route$4 = createFileRoute("/admin/faqs/")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./new-B4nBnvYJ.mjs");
var Route$3 = createFileRoute("/admin/faqs/new")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./users-BXphva6T.mjs");
var Route$2 = createFileRoute("/admin/users/")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./wahano-safar-suraksha-plans-C502-fkJ.mjs");
var Route$1 = createFileRoute("/admin/wahano-safar-suraksha-plans/")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./new-CHmfqL6N.mjs");
var Route = createFileRoute("/admin/wahano-safar-suraksha-plans/new")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var IndexRoute = Route$61.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$62
});
var SlugRoute = Route$63.update({
	id: "/$slug",
	path: "/$slug",
	getParentRoute: () => Route$62
});
var AdminRoute = Route$60.update({
	id: "/admin",
	path: "/admin",
	getParentRoute: () => Route$62
});
var ForgotPasswordRoute = Route$59.update({
	id: "/forgot-password",
	path: "/forgot-password",
	getParentRoute: () => Route$62
});
var LoginRoute = Route$58.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$62
});
var PrivacyPolicyRoute = Route$57.update({
	id: "/privacy-policy",
	path: "/privacy-policy",
	getParentRoute: () => Route$62
});
var ResetPasswordRoute = Route$56.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$62
});
var ReviewDeskRoute = Route$55.update({
	id: "/review-desk",
	path: "/review-desk",
	getParentRoute: () => Route$62
});
var RideFeedbackRoute = Route$54.update({
	id: "/ride-feedback",
	path: "/ride-feedback",
	getParentRoute: () => Route$62
});
var SlugApplyRoute = Route$64.update({
	id: "/$slug_/apply",
	path: "/$slug/apply",
	getParentRoute: () => Route$62
});
var AdminIndexRoute = Route$53.update({
	id: "/",
	path: "/",
	getParentRoute: () => AdminRoute
});
var AdminAboutRoute = Route$52.update({
	id: "/about",
	path: "/about",
	getParentRoute: () => AdminRoute
});
var AdminAgentRequestsRoute = Route$51.update({
	id: "/agent-requests",
	path: "/agent-requests",
	getParentRoute: () => AdminRoute
});
var AdminBannersRoute = Route$50.update({
	id: "/banners",
	path: "/banners",
	getParentRoute: () => AdminRoute
});
var AdminBusinessRulesRoute = Route$49.update({
	id: "/business-rules",
	path: "/business-rules",
	getParentRoute: () => AdminRoute
});
var AdminCategoriesRoute = Route$48.update({
	id: "/categories",
	path: "/categories",
	getParentRoute: () => AdminRoute
});
var AdminComplaintsRoute = Route$47.update({
	id: "/complaints",
	path: "/complaints",
	getParentRoute: () => AdminRoute
});
var AdminCouponUsageRoute = Route$65.update({
	id: "/coupon-usage",
	path: "/coupon-usage",
	getParentRoute: () => AdminRoute
});
var AdminDashboardRoute = Route$46.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AdminRoute
});
var AdminDriverDirectoryRoute = Route$45.update({
	id: "/driver-directory",
	path: "/driver-directory",
	getParentRoute: () => AdminRoute
});
var AdminEnquiriesRoute = Route$44.update({
	id: "/enquiries",
	path: "/enquiries",
	getParentRoute: () => AdminRoute
});
var AdminFranchisesRoute = Route$43.update({
	id: "/franchises",
	path: "/franchises",
	getParentRoute: () => AdminRoute
});
var AdminInstructionsRoute = Route$42.update({
	id: "/instructions",
	path: "/instructions",
	getParentRoute: () => AdminRoute
});
var AdminPartnerCommissionsRoute = Route$41.update({
	id: "/partner-commissions",
	path: "/partner-commissions",
	getParentRoute: () => AdminRoute
});
var AdminPaymentsRoute = Route$40.update({
	id: "/payments",
	path: "/payments",
	getParentRoute: () => AdminRoute
});
var AdminRegistrationsRoute = Route$39.update({
	id: "/registrations",
	path: "/registrations",
	getParentRoute: () => AdminRoute
});
var AdminReviewPlansRoute = Route$38.update({
	id: "/review-plans",
	path: "/review-plans",
	getParentRoute: () => AdminRoute
});
var AdminReviewsRoute = Route$37.update({
	id: "/reviews",
	path: "/reviews",
	getParentRoute: () => AdminRoute
});
var AdminServicesRoute = Route$36.update({
	id: "/services",
	path: "/services",
	getParentRoute: () => AdminRoute
});
var AdminTermsRoute = Route$35.update({
	id: "/terms",
	path: "/terms",
	getParentRoute: () => AdminRoute
});
var AdminTutorialsRoute = Route$34.update({
	id: "/tutorials",
	path: "/tutorials",
	getParentRoute: () => AdminRoute
});
var AdminWalletsRoute = Route$33.update({
	id: "/wallets",
	path: "/wallets",
	getParentRoute: () => AdminRoute
});
var AdminWithdrawRequestsRoute = Route$32.update({
	id: "/withdraw-requests",
	path: "/withdraw-requests",
	getParentRoute: () => AdminRoute
});
var DriverDashboardRoute = Route$31.update({
	id: "/driver/dashboard",
	path: "/driver/dashboard",
	getParentRoute: () => Route$62
});
var DriverDocumentsRoute = Route$30.update({
	id: "/driver/documents",
	path: "/driver/documents",
	getParentRoute: () => Route$62
});
var DriverPlansRoute = Route$29.update({
	id: "/driver/plans",
	path: "/driver/plans",
	getParentRoute: () => Route$62
});
var DriverRidesRoute = Route$28.update({
	id: "/driver/rides",
	path: "/driver/rides",
	getParentRoute: () => Route$62
});
var DriverSubscriptionsRoute = Route$27.update({
	id: "/driver/subscriptions",
	path: "/driver/subscriptions",
	getParentRoute: () => Route$62
});
var DriverVerificationRoute = Route$26.update({
	id: "/driver/verification",
	path: "/driver/verification",
	getParentRoute: () => Route$62
});
var DriverWalletRoute = Route$25.update({
	id: "/driver/wallet",
	path: "/driver/wallet",
	getParentRoute: () => Route$62
});
var OffRoleAgentAccountsRoute = Route$24.update({
	id: "/off-role-agent/accounts",
	path: "/off-role-agent/accounts",
	getParentRoute: () => Route$62
});
var OffRoleAgentDashboardRoute = Route$23.update({
	id: "/off-role-agent/dashboard",
	path: "/off-role-agent/dashboard",
	getParentRoute: () => Route$62
});
var OffRoleAgentEarningsRoute = Route$22.update({
	id: "/off-role-agent/earnings",
	path: "/off-role-agent/earnings",
	getParentRoute: () => Route$62
});
var OffRoleAgentEnquiriesRoute = Route$21.update({
	id: "/off-role-agent/enquiries",
	path: "/off-role-agent/enquiries",
	getParentRoute: () => Route$62
});
var OffRoleAgentSoldPlansRoute = Route$20.update({
	id: "/off-role-agent/sold-plans",
	path: "/off-role-agent/sold-plans",
	getParentRoute: () => Route$62
});
var OnRoleAgentAccountsRoute = Route$19.update({
	id: "/on-role-agent/accounts",
	path: "/on-role-agent/accounts",
	getParentRoute: () => Route$62
});
var OnRoleAgentDashboardRoute = Route$18.update({
	id: "/on-role-agent/dashboard",
	path: "/on-role-agent/dashboard",
	getParentRoute: () => Route$62
});
var OnRoleAgentEarningsRoute = Route$17.update({
	id: "/on-role-agent/earnings",
	path: "/on-role-agent/earnings",
	getParentRoute: () => Route$62
});
var OnRoleAgentEnquiriesRoute = Route$16.update({
	id: "/on-role-agent/enquiries",
	path: "/on-role-agent/enquiries",
	getParentRoute: () => Route$62
});
var OnRoleAgentSoldPlansRoute = Route$15.update({
	id: "/on-role-agent/sold-plans",
	path: "/on-role-agent/sold-plans",
	getParentRoute: () => Route$62
});
var ServicesSlugRoute = Route$74.update({
	id: "/services/$slug",
	path: "/services/$slug",
	getParentRoute: () => Route$62
});
var WahanoSafarSurakshaIndexRoute = Route$14.update({
	id: "/wahano-safar-suraksha/",
	path: "/wahano-safar-suraksha/",
	getParentRoute: () => Route$62
});
var WahanoSafarSurakshaAgentLoginRoute = Route$13.update({
	id: "/wahano-safar-suraksha/agent-login",
	path: "/wahano-safar-suraksha/agent-login",
	getParentRoute: () => Route$62
});
var WahanoSafarSurakshaBecomeAgentRoute = Route$12.update({
	id: "/wahano-safar-suraksha/become-agent",
	path: "/wahano-safar-suraksha/become-agent",
	getParentRoute: () => Route$62
});
var WahanoSafarSurakshaProfileRoute = Route$11.update({
	id: "/wahano-safar-suraksha/profile",
	path: "/wahano-safar-suraksha/profile",
	getParentRoute: () => Route$62
});
var AdminAgentsIndexRoute = Route$10.update({
	id: "/agents/",
	path: "/agents/",
	getParentRoute: () => AdminRoute
});
var AdminAgentsNewRoute = Route$72.update({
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
var AdminPartnersIdRoute = Route$73.update({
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
	AdminComplaintsRoute,
	AdminCouponUsageRoute,
	AdminDashboardRoute,
	AdminDriverDirectoryRoute,
	AdminEnquiriesRoute,
	AdminFranchisesRoute,
	AdminInstructionsRoute,
	AdminPartnerCommissionsRoute,
	AdminPaymentsRoute,
	AdminRegistrationsRoute,
	AdminReviewPlansRoute,
	AdminReviewsRoute,
	AdminServicesRoute,
	AdminTermsRoute,
	AdminTutorialsRoute,
	AdminWalletsRoute,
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
	AdminAgentsIdEditRoute: Route$71.update({
		id: "/agents/$id/edit",
		path: "/agents/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminCouponsIdEditRoute: Route$66.update({
		id: "/coupons/$id/edit",
		path: "/coupons/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminDriversIdUploadRoute: Route$75.update({
		id: "/drivers/$id/upload",
		path: "/drivers/$id/upload",
		getParentRoute: () => AdminRoute
	}),
	AdminDriversIdViewRoute: Route$76.update({
		id: "/drivers/$id/view",
		path: "/drivers/$id/view",
		getParentRoute: () => AdminRoute
	}),
	AdminEducationIdEditRoute: Route$69.update({
		id: "/education/$id/edit",
		path: "/education/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminFaqsIdEditRoute: Route$68.update({
		id: "/faqs/$id/edit",
		path: "/faqs/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminUsersIdEditRoute: Route$70.update({
		id: "/users/$id/edit",
		path: "/users/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminWahanoSafarSurakshaPlansIdEditRoute: Route$67.update({
		id: "/wahano-safar-suraksha-plans/$id/edit",
		path: "/wahano-safar-suraksha-plans/$id/edit",
		getParentRoute: () => AdminRoute
	})
};
var rootRouteChildren = {
	IndexRoute,
	SlugRoute,
	AdminRoute: AdminRoute._addFileChildren(AdminRouteChildren),
	ForgotPasswordRoute,
	LoginRoute,
	PrivacyPolicyRoute,
	ResetPasswordRoute,
	ReviewDeskRoute,
	RideFeedbackRoute,
	SlugApplyRoute,
	DriverDashboardRoute,
	DriverDocumentsRoute,
	DriverPlansRoute,
	DriverRidesRoute,
	DriverSubscriptionsRoute,
	DriverVerificationRoute,
	DriverWalletRoute,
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
var routeTree = Route$62._addFileChildren(rootRouteChildren)._addFileTypes();
var prefix = "/wahano/admin";
var auth = /* @__PURE__ */ new Set([
	"/login",
	"/forgot-password",
	"/reset-password"
]);
var normalize = (path) => path.replace(/\/+$/, "") || "/";
function internalPath(path) {
	const clean = normalize(path);
	if (clean === "/wahano-safar-suraksha/login") return "/login";
	if (clean === prefix) return "/admin/dashboard";
	if (!clean.startsWith("/wahano/admin/")) return path;
	const suffix = clean.slice(13);
	return auth.has(suffix) ? suffix : "/admin" + suffix;
}
function publicPath(path) {
	const clean = normalize(path);
	if (auth.has(clean)) return prefix + clean;
	if (clean === "/admin") return "/wahano/admin/dashboard";
	if (clean.startsWith("/admin/")) return "/wahano" + clean;
	return path;
}
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0,
		rewrite: {
			input: ({ url }) => {
				url.pathname = internalPath(url.pathname);
				return url;
			},
			output: ({ url }) => {
				url.pathname = publicPath(url.pathname);
				return url;
			}
		}
	});
};
//#endregion
export { getRouter };
