import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Dt as CircleAlert, jt as Check, tt as IndianRupee, vt as Copy } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { n as AlertDescription, t as Alert } from "./alert-JbV9qBbI.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-DOhZAhtG.mjs";
import { t as Skeleton } from "./skeleton-0XVNlO1a.mjs";
import { r as ROLE_LABELS } from "./auth-BUnA4EVc.mjs";
import { t as Badge } from "./badge-CLNHRYfO.mjs";
import { a as getMyEarnings, o as getMyReferralCodes, r as formatRupees } from "./agentPanelService-CZ_LkcZV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AgentDashboardContent-aYLobFEO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
async function copyToClipboard(text) {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		try {
			const area = document.createElement("textarea");
			area.value = text;
			area.setAttribute("readonly", "");
			area.style.position = "fixed";
			area.style.opacity = "0";
			document.body.appendChild(area);
			area.select();
			const copied = document.execCommand("copy");
			document.body.removeChild(area);
			return copied;
		} catch {
			return false;
		}
	}
}
function ReferralCodeRow({ referral }) {
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [copyFailed, setCopyFailed] = (0, import_react.useState)(false);
	const timer = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => () => {
		if (timer.current) clearTimeout(timer.current);
	}, []);
	const handleCopy = async () => {
		const ok = await copyToClipboard(referral.code);
		setCopied(ok);
		setCopyFailed(!ok);
		if (timer.current) clearTimeout(timer.current);
		timer.current = setTimeout(() => {
			setCopied(false);
			setCopyFailed(false);
		}, 2e3);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-3 sm:gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "select-all break-all font-mono text-4xl font-extrabold tracking-widest text-primary sm:text-5xl",
				"aria-label": `Your referral code is ${referral.code}`,
				children: referral.code
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				"₹",
				referral.discountAmount,
				" off · ",
				referral.services
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				disabled: referral.status !== "active",
				type: "button",
				variant: "outline",
				size: "lg",
				onClick: handleCopy,
				className: "gap-2",
				"aria-live": "polite",
				children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "text-success-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {}), copied ? "Copied!" : copyFailed ? "Press Ctrl+C" : "Copy"]
			}),
			referral.status === "inactive" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				variant: "secondary",
				children: "Inactive"
			})
		]
	});
}
function AgentDashboardContent() {
	const { user } = useAuth();
	const [summary, setSummary] = (0, import_react.useState)(null);
	const [referralCodes, setReferralCodes] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [isLoadingCodes, setIsLoadingCodes] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let active = true;
		getMyEarnings().then((result) => active && setSummary(result.summary)).catch((err) => active && setError(err instanceof Error ? err.message : "Failed to load your earnings.")).finally(() => active && setIsLoading(false));
		getMyReferralCodes().then((codes) => active && setReferralCodes(codes)).catch((err) => active && setError(err instanceof Error ? err.message : "Failed to load your referral code.")).finally(() => active && setIsLoadingCodes(false));
		return () => {
			active = false;
		};
	}, []);
	if (!user) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: ["Hello ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-primary",
					children: ROLE_LABELS[user.role]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: user.name
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
				className: "pb-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-sm font-medium",
					children: "Your Referral Code"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [isLoadingCodes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-14 w-64 bg-muted" }) : referralCodes.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-4",
					children: referralCodes.map((referral) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReferralCodeRow, { referral }, referral.code))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "No referral code has been assigned to you yet. Please contact the admin."
				}), referralCodes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Share this code with your clients. When they enter it at checkout while buying a plan, the sale is added to your account"
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-5 sm:grid-cols-2 xl:grid-cols-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "flex flex-row items-center justify-between space-y-0 pb-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-sm font-medium",
						children: "Amount Earned"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IndianRupee, { className: "h-5 w-5 text-muted-foreground" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-9 w-28 bg-muted" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-3xl font-bold",
					children: formatRupees(summary?.totalEarned ?? 0)
				}) })] })
			})
		]
	});
}
//#endregion
export { AgentDashboardContent as t };
