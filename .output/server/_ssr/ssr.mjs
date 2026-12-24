//#region node_modules/.nitro/vite/services/ssr/index.js
var lastCapturedError;
var TTL_MS = 5e3;
function record(error) {
	lastCapturedError = {
		error,
		at: Date.now()
	};
}
var CAUSE_DEPTH_LIMIT = 5;
var DESCRIPTION_LENGTH_LIMIT = 8e3;
function describeError(error) {
	const parts = [];
	let current = error;
	for (let depth = 0; depth < CAUSE_DEPTH_LIMIT && current != null; depth++) {
		if (!(current instanceof Error)) {
			parts.push(typeof current === "string" ? current : safeStringify(current));
			break;
		}
		const label = depth === 0 ? "" : "caused by: ";
		const status = describeStatus(current);
		parts.push(`${label}${current.stack ?? `${current.name}: ${current.message}`}${status}`);
		current = current.cause;
	}
	return parts.join("\n").slice(0, DESCRIPTION_LENGTH_LIMIT);
}
function describeStatus(error) {
	const { status, statusCode } = error;
	const value = status ?? statusCode;
	return typeof value === "number" ? ` (status ${value})` : "";
}
function safeStringify(value) {
	try {
		return JSON.stringify(value) ?? String(value);
	} catch {
		return String(value);
	}
}
function isErrorLike(value) {
	return value instanceof Error;
}
var originalConsoleError = console.error.bind(console);
console.error = (...args) => {
	originalConsoleError(...args.map((arg) => {
		if (!isErrorLike(arg)) return arg;
		record(arg);
		return describeError(arg);
	}));
};
if (typeof globalThis.addEventListener === "function") {
	globalThis.addEventListener("error", (event) => record(event.error ?? event));
	globalThis.addEventListener("unhandledrejection", (event) => record(event.reason));
}
function consumeLastCapturedError() {
	if (!lastCapturedError) return void 0;
	if (Date.now() - lastCapturedError.at > TTL_MS) {
		lastCapturedError = void 0;
		return;
	}
	const { error } = lastCapturedError;
	lastCapturedError = void 0;
	return error;
}
var driverTheme = {
	navy: "#0B1D65",
	yellow: "#FFD51A",
	white: "#FFFFFF",
	family: "Inter",
	banner: {
		radius: 24,
		vertical: 24,
		horizontal: 18,
		dividerGap: 16
	},
	sizes: {
		xs: 11,
		sm: 13,
		md: 15,
		lg: 18,
		xl: 22,
		xxl: 26,
		heading: 27,
		title: 30
	},
	weights: {
		regular: "400",
		medium: "500",
		semibold: "600",
		bold: "700"
	},
	spacing: {
		xs: 4,
		sm: 8,
		md: 12,
		lg: 16,
		xl: 24,
		xxl: 32
	},
	radius: {
		sm: 8,
		md: 12,
		lg: 16,
		xl: 32,
		pill: 999
	}
};
var brand = {
	50: "#F5F8FF",
	100: "#EBF1FF",
	200: "#DBE5FF",
	300: "#B3C7FF",
	400: "#8DA9FF",
	500: "#6388FA",
	600: driverTheme.navy,
	700: driverTheme.navy,
	800: "#103ACB",
	900: driverTheme.navy,
	950: driverTheme.navy
};
var colors = {
	brand,
	paper: driverTheme.white,
	canvas: "#F4F7FC",
	ink: "#0B183B",
	overlay: "#030B24",
	whatsapp: "#15803D",
	copy: {
		50: "#F7F9FD",
		100: "#EFF3FA",
		200: "#DFE6F3",
		300: "#C5CFE3",
		400: "#69778F",
		500: "#586681",
		600: "#455571",
		700: "#34435F",
		800: "#243452",
		900: "#142447"
	},
	success: {
		50: "#ECFDF5",
		100: "#D1FAE5",
		200: "#A7F3D0",
		300: "#6EE7B7",
		600: "#047857",
		700: "#046C50",
		800: "#065F46"
	},
	warning: {
		50: "#FFFBEB",
		200: "#FDE68A",
		300: "#FCD34D",
		800: "#92400E"
	},
	danger: {
		50: "#FEF2F2",
		100: "#FEE2E2",
		200: "#FECACA",
		300: "#FCA5A5",
		400: "#F87171",
		500: "#EF4444",
		600: "#DC2626",
		700: "#B91C1C",
		800: "#991B1B"
	},
	info: {
		50: "#EFF6FF",
		100: "#DBEAFE",
		200: "#BFDBFE",
		300: "#93C5FD",
		600: "#2563EB",
		700: "#1D4ED8",
		800: "#1E40AF"
	},
	review: {
		50: "#FAF5FF",
		100: "#F3E8FF",
		200: "#E9D5FF",
		300: "#D8B4FE",
		600: "#9333EA",
		700: "#7E22CE",
		800: "#6B21A8"
	},
	highlight: {
		50: "#FFF7ED",
		100: "#FFEDD5",
		200: "#FED7AA",
		300: "#FDBA74",
		500: "#F97316",
		600: "#EA580C",
		700: "#C2410C"
	}
};
brand[600], brand[700], brand[500], brand[200], colors.paper;
var tokens = {
	background: colors.paper,
	surface: colors.paper,
	card: colors.paper,
	"card-elevated": colors.paper,
	foreground: colors.ink,
	"muted-foreground": colors.copy[500],
	border: colors.copy[200],
	brand: brand[600],
	"brand-hover": "color-mix(in srgb, var(--brand) 85%, black)",
	"brand-highlight": driverTheme.yellow,
	"brand-foreground": colors.paper,
	accent: brand[100],
	"accent-foreground": brand[900],
	whatsapp: colors.whatsapp,
	danger: colors.danger[700],
	primary: brand[600],
	"primary-foreground": colors.paper,
	secondary: brand[100],
	"secondary-foreground": brand[900],
	muted: colors.copy[100],
	popover: colors.paper,
	"popover-foreground": colors.ink,
	"card-foreground": colors.ink,
	destructive: colors.danger[700],
	"destructive-foreground": colors.paper,
	input: colors.copy[300],
	ring: brand[600],
	sidebar: brand[950],
	"sidebar-label": brand[200],
	"sidebar-hover": "color-mix(in srgb, var(--sidebar) 85%, white)",
	"table-header": brand[100],
	footer: brand[950],
	section: brand[50]
};
function renderErrorPage() {
	return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page didn't load</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: ${tokens.section}; color: ${tokens.foreground}; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: ${tokens["muted-foreground"]}; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: ${tokens.brand}; color: ${tokens.surface}; }
      .secondary { background: ${tokens.surface}; color: ${tokens.foreground}; border-color: ${tokens.input}; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>This page didn't load</h1>
      <p>Something went wrong on our end. You can try refreshing or head back home.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Try again</button>
        <a class="secondary" href="/">Go home</a>
      </div>
    </div>
  </body>
</html>`;
}
var serverEntryPromise;
async function getServerEntry() {
	if (!serverEntryPromise) serverEntryPromise = import("./server-BDS-Kvi-.mjs").then((m) => m.default ?? m);
	return serverEntryPromise;
}
async function normalizeCatastrophicSsrResponse(response) {
	if (response.status < 500) return response;
	if (!(response.headers.get("content-type") ?? "").includes("application/json")) return response;
	const body = await response.clone().text();
	if (!isH3SwallowedErrorBody(body)) return response;
	console.error(consumeLastCapturedError() ?? /* @__PURE__ */ new Error(`h3 swallowed SSR error: ${body}`));
	return new Response(renderErrorPage(), {
		status: 500,
		headers: { "content-type": "text/html; charset=utf-8" }
	});
}
function isH3SwallowedErrorBody(body) {
	try {
		const payload = JSON.parse(body);
		return payload.unhandled === true && payload.message === "HTTPError";
	} catch {
		return false;
	}
}
var server_default = { async fetch(request, env, ctx) {
	try {
		const url = new URL(request.url);
		const path = url.pathname.replace(/\/+$/, "");
		let destination;
		if (path === "/insurance" || path === "/safar-suraksha") destination = "/";
		const oldPlan = path.match(/^\/insurance\/([a-z0-9][a-z0-9-]*)(\/apply)?$/i);
		if (oldPlan) destination = "/" + oldPlan[1] + (oldPlan[2] ?? "");
		if (/^\/insurance\/(profile|login|agent-login|driver-login|become-agent)$/.test(path)) destination = path.replace("/insurance/", "/wahano-safar-suraksha/").replace("/driver-login", "/agent-login");
		const login = path.match(/^\/(?:insurance|safar-suraksha|wahano-safar-suraksha)\/(agent|driver|franchise)-login$/);
		if (login) destination = login[1] === "agent" ? "/wahano/login" : "/wahano/" + login[1] + "/login";
		if (/^\/admin\/insurance-plans(?:\/|$)/.test(path)) destination = path.replace("/admin/insurance-plans", "/admin/wahano-safar-suraksha-plans");
		if (destination && (request.method === "GET" || request.method === "HEAD")) return new Response(null, {
			status: 308,
			headers: { Location: destination + url.search }
		});
		return await normalizeCatastrophicSsrResponse(await (await getServerEntry()).fetch(request, env, ctx));
	} catch (error) {
		console.error(error);
		return new Response(renderErrorPage(), {
			status: 500,
			headers: { "content-type": "text/html; charset=utf-8" }
		});
	}
} };
//#endregion
export { server_default as default, tokens as n, renderErrorPage as t };
