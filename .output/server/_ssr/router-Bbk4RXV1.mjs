import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { c as HeadContent, d as createRouter, f as Outlet, g as Link, h as createRootRouteWithContext, m as createFileRoute, p as lazyRouteComponent, s as Scripts, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Route$71 } from "../_slug-D7c7b79B.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as AuthContext } from "./AuthContext-z4wOfcob.mjs";
import { t as Route$72 } from "../_slug_.apply-DH2derJy.mjs";
import { r as ROLE_LABELS } from "./auth-BUnA4EVc.mjs";
import { t as Route$73 } from "./coupon-usage-DRB_zEhg.mjs";
import { t as Route$74 } from "./edit-OB3DPKSE.mjs";
import { t as Route$75 } from "./edit-B4CFvuVb.mjs";
import { t as Route$76 } from "./edit-NF2p2RxI.mjs";
import { t as Route$77 } from "./edit-CTrEH-qU.mjs";
import { t as Route$78 } from "./edit-BEuNcPi3.mjs";
import { t as Route$79 } from "./edit-BpLt5T5J.mjs";
import { t as Route$80 } from "./new-DuDxvqjw.mjs";
import { t as Route$81 } from "./partners._id-B2ODzpfh.mjs";
import { t as Route$82 } from "./services._slug-BqCTm6Z9.mjs";
import { t as Route$83 } from "./upload-DXj1hxw5.mjs";
import { t as Route$84 } from "./view-rYscxQtP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-Bbk4RXV1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-BJEhSW6z.css";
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
			password,
			portal: "admin"
		}
	})).user;
};
var loginWithMobileRequest = async (phone, password, role) => {
	return (await apiRequest("/api/auth/login-mobile", {
		method: "POST",
		body: {
			phone,
			password,
			role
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
	const loginWithMobile = (0, import_react.useCallback)(async (phone, password, role) => {
		const loggedInUser = await loginWithMobileRequest(phone, password, role);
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
var Route$70 = createRootRouteWithContext()({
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
	const { queryClient } = Route$70.useRouteContext();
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
var $$splitComponentImporter$69 = () => import("./routes-O_xK0SDp.mjs");
var Route$69 = createFileRoute("/")({
	component: lazyRouteComponent($$splitComponentImporter$69, "component"),
	head: safarHead
});
var $$splitComponentImporter$68 = () => import("./admin-xDKZeyx1.mjs");
var Route$68 = createFileRoute("/admin")({
	component: lazyRouteComponent($$splitComponentImporter$68, "component"),
	head: () => ({ meta: [{ title: "Admin | WAHANO" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$67 = () => import("./forgot-password-1E-XmBFb.mjs");
var Route$67 = createFileRoute("/forgot-password")({
	component: lazyRouteComponent($$splitComponentImporter$67, "component"),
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
var $$splitComponentImporter$66 = () => import("./login-RsgQlo52.mjs");
var Route$66 = createFileRoute("/login")({
	component: lazyRouteComponent($$splitComponentImporter$66, "component"),
	head: () => ({ meta: [{ title: "Login | WAHANO" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$65 = () => import("./privacy-policy-DIIzd4Ee.mjs");
var Route$65 = createFileRoute("/privacy-policy")({
	head: () => ({ meta: [{ title: "Privacy Policy | Wahano Safar Suraksha" }] }),
	component: lazyRouteComponent($$splitComponentImporter$65, "component")
});
var $$splitComponentImporter$64 = () => import("./reset-password-CFHcq_Ny.mjs");
var Route$64 = createFileRoute("/reset-password")({
	component: lazyRouteComponent($$splitComponentImporter$64, "component"),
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
var $$splitComponentImporter$63 = () => import("./review-desk-NNPnpann.mjs");
var Route$63 = createFileRoute("/review-desk")({ component: lazyRouteComponent($$splitComponentImporter$63, "component") });
var $$splitComponentImporter$62 = () => import("./ride-feedback-CbvcmjLA.mjs");
var Route$62 = createFileRoute("/ride-feedback")({
	component: lazyRouteComponent($$splitComponentImporter$62, "component"),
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
var $$splitComponentImporter$61 = () => import("./admin-B_C3uoQp.mjs");
var Route$61 = createFileRoute("/admin/")({ component: lazyRouteComponent($$splitComponentImporter$61, "component") });
var $$splitComponentImporter$60 = () => import("./about-vXFc9WeB.mjs");
var Route$60 = createFileRoute("/admin/about")({ component: lazyRouteComponent($$splitComponentImporter$60, "component") });
var $$splitComponentImporter$59 = () => import("./agent-requests-DeS1Ghdh.mjs");
var Route$59 = createFileRoute("/admin/agent-requests")({ component: lazyRouteComponent($$splitComponentImporter$59, "component") });
var $$splitComponentImporter$58 = () => import("./banners-C5Ud2SU1.mjs");
var Route$58 = createFileRoute("/admin/banners")({ component: lazyRouteComponent($$splitComponentImporter$58, "component") });
var $$splitComponentImporter$57 = () => import("./business-rules-DYnrKSLJ.mjs");
var Route$57 = createFileRoute("/admin/business-rules")({ component: lazyRouteComponent($$splitComponentImporter$57, "component") });
var $$splitComponentImporter$56 = () => import("./categories-DSVw2Z0H.mjs");
var Route$56 = createFileRoute("/admin/categories")({ component: lazyRouteComponent($$splitComponentImporter$56, "component") });
var $$splitComponentImporter$55 = () => import("./complaints-d7oeRY4F.mjs");
var Route$55 = createFileRoute("/admin/complaints")({ component: lazyRouteComponent($$splitComponentImporter$55, "component") });
var $$splitComponentImporter$54 = () => import("./dashboard-BKXSgOBP.mjs");
var Route$54 = createFileRoute("/admin/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$54, "component") });
var $$splitComponentImporter$53 = () => import("./driver-directory-YpYj1HVz.mjs");
var Route$53 = createFileRoute("/admin/driver-directory")({ component: lazyRouteComponent($$splitComponentImporter$53, "component") });
var $$splitComponentImporter$52 = () => import("./enquiries-I3mNKVqk.mjs");
var Route$52 = createFileRoute("/admin/enquiries")({ component: lazyRouteComponent($$splitComponentImporter$52, "component") });
var $$splitComponentImporter$51 = () => import("./franchises-Dgqkf4Mr.mjs");
var Route$51 = createFileRoute("/admin/franchises")({ component: lazyRouteComponent($$splitComponentImporter$51, "component") });
var $$splitComponentImporter$50 = () => import("./instructions-Djx8a7qR.mjs");
var Route$50 = createFileRoute("/admin/instructions")({ component: lazyRouteComponent($$splitComponentImporter$50, "component") });
var $$splitComponentImporter$49 = () => import("./partner-commissions-CBV_FBNd.mjs");
var Route$49 = createFileRoute("/admin/partner-commissions")({ component: lazyRouteComponent($$splitComponentImporter$49, "component") });
var $$splitComponentImporter$48 = () => import("./payments-bFfgPCPd.mjs");
var Route$48 = createFileRoute("/admin/payments")({ component: lazyRouteComponent($$splitComponentImporter$48, "component") });
var $$splitComponentImporter$47 = () => import("./registrations-BD-o9OVS.mjs");
var Route$47 = createFileRoute("/admin/registrations")({ component: lazyRouteComponent($$splitComponentImporter$47, "component") });
var $$splitComponentImporter$46 = () => import("./review-plans-BbrQd-NA.mjs");
var Route$46 = createFileRoute("/admin/review-plans")({ component: lazyRouteComponent($$splitComponentImporter$46, "component") });
var $$splitComponentImporter$45 = () => import("./reviews-B0plrrJN.mjs");
var Route$45 = createFileRoute("/admin/reviews")({ component: lazyRouteComponent($$splitComponentImporter$45, "component") });
var $$splitComponentImporter$44 = () => import("./services-iho5u3IG.mjs");
var Route$44 = createFileRoute("/admin/services")({ component: lazyRouteComponent($$splitComponentImporter$44, "component") });
var $$splitComponentImporter$43 = () => import("./terms-DoIvE1pJ.mjs");
var Route$43 = createFileRoute("/admin/terms")({ component: lazyRouteComponent($$splitComponentImporter$43, "component") });
var $$splitComponentImporter$42 = () => import("./tutorials-DY52Ioa-.mjs");
var Route$42 = createFileRoute("/admin/tutorials")({ component: lazyRouteComponent($$splitComponentImporter$42, "component") });
var $$splitComponentImporter$41 = () => import("./wallets-CXBMH8H2.mjs");
var Route$41 = createFileRoute("/admin/wallets")({ component: lazyRouteComponent($$splitComponentImporter$41, "component") });
var $$splitComponentImporter$40 = () => import("./withdraw-requests-BZLb8ldG.mjs");
var Route$40 = createFileRoute("/admin/withdraw-requests")({ component: lazyRouteComponent($$splitComponentImporter$40, "component") });
var $$splitComponentImporter$39 = () => import("./dashboard-6SE3f29P.mjs");
var Route$39 = createFileRoute("/driver/dashboard")({
	component: lazyRouteComponent($$splitComponentImporter$39, "component"),
	head: () => ({ meta: [{ title: "Driver Dashboard | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$38 = () => import("./documents-Bj7g5LUx.mjs");
var Route$38 = createFileRoute("/driver/documents")({
	component: lazyRouteComponent($$splitComponentImporter$38, "component"),
	head: () => ({ meta: [{ title: "View Doc | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$37 = () => import("./plans-CvPWe6VA.mjs");
var Route$37 = createFileRoute("/driver/plans")({
	component: lazyRouteComponent($$splitComponentImporter$37, "component"),
	head: () => ({ meta: [{ title: "Plans | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$36 = () => import("./rides-CYELkKoe.mjs");
var Route$36 = createFileRoute("/driver/rides")({ component: lazyRouteComponent($$splitComponentImporter$36, "component") });
var $$splitComponentImporter$35 = () => import("./subscriptions-wpaTl1AS.mjs");
var Route$35 = createFileRoute("/driver/subscriptions")({ component: lazyRouteComponent($$splitComponentImporter$35, "component") });
var $$splitComponentImporter$34 = () => import("./verification-xFq3UMNe.mjs");
var Route$34 = createFileRoute("/driver/verification")({ component: lazyRouteComponent($$splitComponentImporter$34, "component") });
var $$splitComponentImporter$33 = () => import("./wallet-CqYbH_k_.mjs");
var Route$33 = createFileRoute("/driver/wallet")({ component: lazyRouteComponent($$splitComponentImporter$33, "component") });
var $$splitComponentImporter$32 = () => import("./accounts-DYrFTrq4.mjs");
var Route$32 = createFileRoute("/off-role-agent/accounts")({
	component: lazyRouteComponent($$splitComponentImporter$32, "component"),
	head: () => ({ meta: [{ title: "Accounts | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$31 = () => import("./dashboard-D_BW-N7Y.mjs");
var Route$31 = createFileRoute("/off-role-agent/dashboard")({
	component: lazyRouteComponent($$splitComponentImporter$31, "component"),
	head: () => ({ meta: [{ title: `${ROLE_LABELS.off_role_agent} Dashboard | Wahano Safar Suraksha` }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$30 = () => import("./earnings-Cy1OwG9z.mjs");
var Route$30 = createFileRoute("/off-role-agent/earnings")({
	component: lazyRouteComponent($$splitComponentImporter$30, "component"),
	head: () => ({ meta: [{ title: "Earnings | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$29 = () => import("./enquiries-De0Kgi0m.mjs");
var Route$29 = createFileRoute("/off-role-agent/enquiries")({
	component: lazyRouteComponent($$splitComponentImporter$29, "component"),
	head: () => ({ meta: [{ title: "Enquiry | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$28 = () => import("./sold-plans-Bf9JzF-G.mjs");
var Route$28 = createFileRoute("/off-role-agent/sold-plans")({
	component: lazyRouteComponent($$splitComponentImporter$28, "component"),
	head: () => ({ meta: [{ title: "Sold Plans | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$27 = () => import("./accounts-C9FStGxs.mjs");
var Route$27 = createFileRoute("/on-role-agent/accounts")({
	component: lazyRouteComponent($$splitComponentImporter$27, "component"),
	head: () => ({ meta: [{ title: "Accounts | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$26 = () => import("./dashboard-C913Vdea.mjs");
var Route$26 = createFileRoute("/on-role-agent/dashboard")({
	component: lazyRouteComponent($$splitComponentImporter$26, "component"),
	head: () => ({ meta: [{ title: "On-Role Agent Dashboard | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$25 = () => import("./earnings-DjFRKk0b.mjs");
var Route$25 = createFileRoute("/on-role-agent/earnings")({
	component: lazyRouteComponent($$splitComponentImporter$25, "component"),
	head: () => ({ meta: [{ title: "Earnings | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$24 = () => import("./enquiries-DtTQZcqX.mjs");
var Route$24 = createFileRoute("/on-role-agent/enquiries")({
	component: lazyRouteComponent($$splitComponentImporter$24, "component"),
	head: () => ({ meta: [{ title: "Enquiry | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$23 = () => import("./sold-plans-B48iKO_k.mjs");
var Route$23 = createFileRoute("/on-role-agent/sold-plans")({
	component: lazyRouteComponent($$splitComponentImporter$23, "component"),
	head: () => ({ meta: [{ title: "Sold Plans | Wahano Safar Suraksha" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] })
});
var $$splitComponentImporter$22 = () => import("./wahano-safar-suraksha-DtkUwt3G.mjs");
var Route$22 = createFileRoute("/wahano-safar-suraksha/")({
	component: lazyRouteComponent($$splitComponentImporter$22, "component"),
	head: safarHead
});
var $$splitComponentImporter$21 = () => import("./agent-login-Dp7xdKpp.mjs");
var Route$21 = createFileRoute("/wahano-safar-suraksha/agent-login")({ component: lazyRouteComponent($$splitComponentImporter$21, "component") });
var $$splitComponentImporter$20 = () => import("./become-agent-CfuVTES0.mjs");
var Route$20 = createFileRoute("/wahano-safar-suraksha/become-agent")({ component: lazyRouteComponent($$splitComponentImporter$20, "component") });
var $$splitComponentImporter$19 = () => import("./profile-CtWled8_.mjs");
var Route$19 = createFileRoute("/wahano-safar-suraksha/profile")({ component: lazyRouteComponent($$splitComponentImporter$19, "component") });
var $$splitComponentImporter$18 = () => import("./wahano.login-DJift_Lo.mjs");
var Route$18 = createFileRoute("/wahano/login")({ component: lazyRouteComponent($$splitComponentImporter$18, "component") });
var $$splitComponentImporter$17 = () => import("./agents-UiYVPpXT.mjs");
var Route$17 = createFileRoute("/admin/agents/")({ component: lazyRouteComponent($$splitComponentImporter$17, "component") });
var $$splitComponentImporter$16 = () => import("./coupons-CV61JKlX.mjs");
var Route$16 = createFileRoute("/admin/coupons/")({ component: lazyRouteComponent($$splitComponentImporter$16, "component") });
var $$splitComponentImporter$15 = () => import("./new-C_fFt-b3.mjs");
var Route$15 = createFileRoute("/admin/coupons/new")({ component: lazyRouteComponent($$splitComponentImporter$15, "component") });
var $$splitComponentImporter$14 = () => import("./drivers-DqzR8X7I.mjs");
var Route$14 = createFileRoute("/admin/drivers/")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("./education-CJarAHla.mjs");
var Route$13 = createFileRoute("/admin/education/")({ component: lazyRouteComponent($$splitComponentImporter$13, "component") });
var $$splitComponentImporter$12 = () => import("./new-6mrFluBI.mjs");
var Route$12 = createFileRoute("/admin/education/new")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("./faqs-CkDoH0LB.mjs");
var Route$11 = createFileRoute("/admin/faqs/")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./new-B4nBnvYJ.mjs");
var Route$10 = createFileRoute("/admin/faqs/new")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./users-C8kKtZuc.mjs");
var Route$9 = createFileRoute("/admin/users/")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./wahano-safar-suraksha-plans-C502-fkJ.mjs");
var Route$8 = createFileRoute("/admin/wahano-safar-suraksha-plans/")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./new-CHmfqL6N.mjs");
var Route$7 = createFileRoute("/admin/wahano-safar-suraksha-plans/new")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./wahano.agent.forgot-password-ZW2EG2oF.mjs");
var Route$6 = createFileRoute("/wahano/agent/forgot-password")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./wahano.agent.login-C96u20lF.mjs");
var Route$5 = createFileRoute("/wahano/agent/login")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./wahano.agent.reset-password-yrhIk6rp.mjs");
var Route$4 = createFileRoute("/wahano/agent/reset-password")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./wahano.driver.login-CXvZcUEC.mjs");
var Route$3 = createFileRoute("/wahano/driver/login")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./wahano.franchise.forgot-password-DVTRbjOy.mjs");
var Route$2 = createFileRoute("/wahano/franchise/forgot-password")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./wahano.franchise.login-CYkwihYo.mjs");
var Route$1 = createFileRoute("/wahano/franchise/login")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./wahano.franchise.reset-password-BkiSWPrK.mjs");
var Route = createFileRoute("/wahano/franchise/reset-password")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var IndexRoute = Route$69.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$70
});
var SlugRoute = Route$71.update({
	id: "/$slug",
	path: "/$slug",
	getParentRoute: () => Route$70
});
var AdminRoute = Route$68.update({
	id: "/admin",
	path: "/admin",
	getParentRoute: () => Route$70
});
var ForgotPasswordRoute = Route$67.update({
	id: "/forgot-password",
	path: "/forgot-password",
	getParentRoute: () => Route$70
});
var LoginRoute = Route$66.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$70
});
var PrivacyPolicyRoute = Route$65.update({
	id: "/privacy-policy",
	path: "/privacy-policy",
	getParentRoute: () => Route$70
});
var ResetPasswordRoute = Route$64.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$70
});
var ReviewDeskRoute = Route$63.update({
	id: "/review-desk",
	path: "/review-desk",
	getParentRoute: () => Route$70
});
var RideFeedbackRoute = Route$62.update({
	id: "/ride-feedback",
	path: "/ride-feedback",
	getParentRoute: () => Route$70
});
var SlugApplyRoute = Route$72.update({
	id: "/$slug_/apply",
	path: "/$slug/apply",
	getParentRoute: () => Route$70
});
var AdminIndexRoute = Route$61.update({
	id: "/",
	path: "/",
	getParentRoute: () => AdminRoute
});
var AdminAboutRoute = Route$60.update({
	id: "/about",
	path: "/about",
	getParentRoute: () => AdminRoute
});
var AdminAgentRequestsRoute = Route$59.update({
	id: "/agent-requests",
	path: "/agent-requests",
	getParentRoute: () => AdminRoute
});
var AdminBannersRoute = Route$58.update({
	id: "/banners",
	path: "/banners",
	getParentRoute: () => AdminRoute
});
var AdminBusinessRulesRoute = Route$57.update({
	id: "/business-rules",
	path: "/business-rules",
	getParentRoute: () => AdminRoute
});
var AdminCategoriesRoute = Route$56.update({
	id: "/categories",
	path: "/categories",
	getParentRoute: () => AdminRoute
});
var AdminComplaintsRoute = Route$55.update({
	id: "/complaints",
	path: "/complaints",
	getParentRoute: () => AdminRoute
});
var AdminCouponUsageRoute = Route$73.update({
	id: "/coupon-usage",
	path: "/coupon-usage",
	getParentRoute: () => AdminRoute
});
var AdminDashboardRoute = Route$54.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AdminRoute
});
var AdminDriverDirectoryRoute = Route$53.update({
	id: "/driver-directory",
	path: "/driver-directory",
	getParentRoute: () => AdminRoute
});
var AdminEnquiriesRoute = Route$52.update({
	id: "/enquiries",
	path: "/enquiries",
	getParentRoute: () => AdminRoute
});
var AdminFranchisesRoute = Route$51.update({
	id: "/franchises",
	path: "/franchises",
	getParentRoute: () => AdminRoute
});
var AdminInstructionsRoute = Route$50.update({
	id: "/instructions",
	path: "/instructions",
	getParentRoute: () => AdminRoute
});
var AdminPartnerCommissionsRoute = Route$49.update({
	id: "/partner-commissions",
	path: "/partner-commissions",
	getParentRoute: () => AdminRoute
});
var AdminPaymentsRoute = Route$48.update({
	id: "/payments",
	path: "/payments",
	getParentRoute: () => AdminRoute
});
var AdminRegistrationsRoute = Route$47.update({
	id: "/registrations",
	path: "/registrations",
	getParentRoute: () => AdminRoute
});
var AdminReviewPlansRoute = Route$46.update({
	id: "/review-plans",
	path: "/review-plans",
	getParentRoute: () => AdminRoute
});
var AdminReviewsRoute = Route$45.update({
	id: "/reviews",
	path: "/reviews",
	getParentRoute: () => AdminRoute
});
var AdminServicesRoute = Route$44.update({
	id: "/services",
	path: "/services",
	getParentRoute: () => AdminRoute
});
var AdminTermsRoute = Route$43.update({
	id: "/terms",
	path: "/terms",
	getParentRoute: () => AdminRoute
});
var AdminTutorialsRoute = Route$42.update({
	id: "/tutorials",
	path: "/tutorials",
	getParentRoute: () => AdminRoute
});
var AdminWalletsRoute = Route$41.update({
	id: "/wallets",
	path: "/wallets",
	getParentRoute: () => AdminRoute
});
var AdminWithdrawRequestsRoute = Route$40.update({
	id: "/withdraw-requests",
	path: "/withdraw-requests",
	getParentRoute: () => AdminRoute
});
var DriverDashboardRoute = Route$39.update({
	id: "/driver/dashboard",
	path: "/driver/dashboard",
	getParentRoute: () => Route$70
});
var DriverDocumentsRoute = Route$38.update({
	id: "/driver/documents",
	path: "/driver/documents",
	getParentRoute: () => Route$70
});
var DriverPlansRoute = Route$37.update({
	id: "/driver/plans",
	path: "/driver/plans",
	getParentRoute: () => Route$70
});
var DriverRidesRoute = Route$36.update({
	id: "/driver/rides",
	path: "/driver/rides",
	getParentRoute: () => Route$70
});
var DriverSubscriptionsRoute = Route$35.update({
	id: "/driver/subscriptions",
	path: "/driver/subscriptions",
	getParentRoute: () => Route$70
});
var DriverVerificationRoute = Route$34.update({
	id: "/driver/verification",
	path: "/driver/verification",
	getParentRoute: () => Route$70
});
var DriverWalletRoute = Route$33.update({
	id: "/driver/wallet",
	path: "/driver/wallet",
	getParentRoute: () => Route$70
});
var OffRoleAgentAccountsRoute = Route$32.update({
	id: "/off-role-agent/accounts",
	path: "/off-role-agent/accounts",
	getParentRoute: () => Route$70
});
var OffRoleAgentDashboardRoute = Route$31.update({
	id: "/off-role-agent/dashboard",
	path: "/off-role-agent/dashboard",
	getParentRoute: () => Route$70
});
var OffRoleAgentEarningsRoute = Route$30.update({
	id: "/off-role-agent/earnings",
	path: "/off-role-agent/earnings",
	getParentRoute: () => Route$70
});
var OffRoleAgentEnquiriesRoute = Route$29.update({
	id: "/off-role-agent/enquiries",
	path: "/off-role-agent/enquiries",
	getParentRoute: () => Route$70
});
var OffRoleAgentSoldPlansRoute = Route$28.update({
	id: "/off-role-agent/sold-plans",
	path: "/off-role-agent/sold-plans",
	getParentRoute: () => Route$70
});
var OnRoleAgentAccountsRoute = Route$27.update({
	id: "/on-role-agent/accounts",
	path: "/on-role-agent/accounts",
	getParentRoute: () => Route$70
});
var OnRoleAgentDashboardRoute = Route$26.update({
	id: "/on-role-agent/dashboard",
	path: "/on-role-agent/dashboard",
	getParentRoute: () => Route$70
});
var OnRoleAgentEarningsRoute = Route$25.update({
	id: "/on-role-agent/earnings",
	path: "/on-role-agent/earnings",
	getParentRoute: () => Route$70
});
var OnRoleAgentEnquiriesRoute = Route$24.update({
	id: "/on-role-agent/enquiries",
	path: "/on-role-agent/enquiries",
	getParentRoute: () => Route$70
});
var OnRoleAgentSoldPlansRoute = Route$23.update({
	id: "/on-role-agent/sold-plans",
	path: "/on-role-agent/sold-plans",
	getParentRoute: () => Route$70
});
var ServicesSlugRoute = Route$82.update({
	id: "/services/$slug",
	path: "/services/$slug",
	getParentRoute: () => Route$70
});
var WahanoSafarSurakshaIndexRoute = Route$22.update({
	id: "/wahano-safar-suraksha/",
	path: "/wahano-safar-suraksha/",
	getParentRoute: () => Route$70
});
var WahanoSafarSurakshaAgentLoginRoute = Route$21.update({
	id: "/wahano-safar-suraksha/agent-login",
	path: "/wahano-safar-suraksha/agent-login",
	getParentRoute: () => Route$70
});
var WahanoSafarSurakshaBecomeAgentRoute = Route$20.update({
	id: "/wahano-safar-suraksha/become-agent",
	path: "/wahano-safar-suraksha/become-agent",
	getParentRoute: () => Route$70
});
var WahanoSafarSurakshaProfileRoute = Route$19.update({
	id: "/wahano-safar-suraksha/profile",
	path: "/wahano-safar-suraksha/profile",
	getParentRoute: () => Route$70
});
var WahanoLoginRoute = Route$18.update({
	id: "/wahano/login",
	path: "/wahano/login",
	getParentRoute: () => Route$70
});
var AdminAgentsIndexRoute = Route$17.update({
	id: "/agents/",
	path: "/agents/",
	getParentRoute: () => AdminRoute
});
var AdminAgentsNewRoute = Route$80.update({
	id: "/agents/new",
	path: "/agents/new",
	getParentRoute: () => AdminRoute
});
var AdminCouponsIndexRoute = Route$16.update({
	id: "/coupons/",
	path: "/coupons/",
	getParentRoute: () => AdminRoute
});
var AdminCouponsNewRoute = Route$15.update({
	id: "/coupons/new",
	path: "/coupons/new",
	getParentRoute: () => AdminRoute
});
var AdminDriversIndexRoute = Route$14.update({
	id: "/drivers/",
	path: "/drivers/",
	getParentRoute: () => AdminRoute
});
var AdminEducationIndexRoute = Route$13.update({
	id: "/education/",
	path: "/education/",
	getParentRoute: () => AdminRoute
});
var AdminEducationNewRoute = Route$12.update({
	id: "/education/new",
	path: "/education/new",
	getParentRoute: () => AdminRoute
});
var AdminFaqsIndexRoute = Route$11.update({
	id: "/faqs/",
	path: "/faqs/",
	getParentRoute: () => AdminRoute
});
var AdminFaqsNewRoute = Route$10.update({
	id: "/faqs/new",
	path: "/faqs/new",
	getParentRoute: () => AdminRoute
});
var AdminPartnersIdRoute = Route$81.update({
	id: "/partners/$id",
	path: "/partners/$id",
	getParentRoute: () => AdminRoute
});
var AdminUsersIndexRoute = Route$9.update({
	id: "/users/",
	path: "/users/",
	getParentRoute: () => AdminRoute
});
var AdminWahanoSafarSurakshaPlansIndexRoute = Route$8.update({
	id: "/wahano-safar-suraksha-plans/",
	path: "/wahano-safar-suraksha-plans/",
	getParentRoute: () => AdminRoute
});
var AdminWahanoSafarSurakshaPlansNewRoute = Route$7.update({
	id: "/wahano-safar-suraksha-plans/new",
	path: "/wahano-safar-suraksha-plans/new",
	getParentRoute: () => AdminRoute
});
var WahanoAgentForgotPasswordRoute = Route$6.update({
	id: "/wahano/agent/forgot-password",
	path: "/wahano/agent/forgot-password",
	getParentRoute: () => Route$70
});
var WahanoAgentLoginRoute = Route$5.update({
	id: "/wahano/agent/login",
	path: "/wahano/agent/login",
	getParentRoute: () => Route$70
});
var WahanoAgentResetPasswordRoute = Route$4.update({
	id: "/wahano/agent/reset-password",
	path: "/wahano/agent/reset-password",
	getParentRoute: () => Route$70
});
var WahanoDriverLoginRoute = Route$3.update({
	id: "/wahano/driver/login",
	path: "/wahano/driver/login",
	getParentRoute: () => Route$70
});
var WahanoFranchiseForgotPasswordRoute = Route$2.update({
	id: "/wahano/franchise/forgot-password",
	path: "/wahano/franchise/forgot-password",
	getParentRoute: () => Route$70
});
var WahanoFranchiseLoginRoute = Route$1.update({
	id: "/wahano/franchise/login",
	path: "/wahano/franchise/login",
	getParentRoute: () => Route$70
});
var WahanoFranchiseResetPasswordRoute = Route.update({
	id: "/wahano/franchise/reset-password",
	path: "/wahano/franchise/reset-password",
	getParentRoute: () => Route$70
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
	AdminWahanoSafarSurakshaPlansNewRoute,
	AdminAgentsIndexRoute,
	AdminCouponsIndexRoute,
	AdminDriversIndexRoute,
	AdminEducationIndexRoute,
	AdminFaqsIndexRoute,
	AdminUsersIndexRoute,
	AdminWahanoSafarSurakshaPlansIndexRoute,
	AdminAgentsIdEditRoute: Route$79.update({
		id: "/agents/$id/edit",
		path: "/agents/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminCouponsIdEditRoute: Route$74.update({
		id: "/coupons/$id/edit",
		path: "/coupons/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminDriversIdUploadRoute: Route$83.update({
		id: "/drivers/$id/upload",
		path: "/drivers/$id/upload",
		getParentRoute: () => AdminRoute
	}),
	AdminDriversIdViewRoute: Route$84.update({
		id: "/drivers/$id/view",
		path: "/drivers/$id/view",
		getParentRoute: () => AdminRoute
	}),
	AdminEducationIdEditRoute: Route$78.update({
		id: "/education/$id/edit",
		path: "/education/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminFaqsIdEditRoute: Route$76.update({
		id: "/faqs/$id/edit",
		path: "/faqs/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminUsersIdEditRoute: Route$77.update({
		id: "/users/$id/edit",
		path: "/users/$id/edit",
		getParentRoute: () => AdminRoute
	}),
	AdminWahanoSafarSurakshaPlansIdEditRoute: Route$75.update({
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
	WahanoLoginRoute,
	WahanoSafarSurakshaIndexRoute,
	WahanoAgentForgotPasswordRoute,
	WahanoAgentLoginRoute,
	WahanoAgentResetPasswordRoute,
	WahanoDriverLoginRoute,
	WahanoFranchiseForgotPasswordRoute,
	WahanoFranchiseLoginRoute,
	WahanoFranchiseResetPasswordRoute
};
var routeTree = Route$70._addFileChildren(rootRouteChildren)._addFileTypes();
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
