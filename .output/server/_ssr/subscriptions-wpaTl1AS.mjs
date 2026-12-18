import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { i as openRazorpayCheckout, n as PaymentFailedError, r as loadRazorpay, t as PaymentCancelledError } from "./razorpay-CjM0L83G.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as DriverLayout } from "./DriverLayout-DZ5g8Lpl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/subscriptions-wpaTl1AS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var base = "/api/driver/subscriptions";
var money = (n) => (n / 100).toLocaleString("en-IN", {
	style: "currency",
	currency: "INR"
});
var post = (path, body) => apiRequest(base + path, {
	method: "POST",
	body
});
var date = (s) => new Date(s).toLocaleString("en-IN", {
	timeZone: "Asia/Kolkata",
	dateStyle: "medium",
	timeStyle: "short"
});
function Subscriptions() {
	const { user } = useAuth();
	const { data, error, refetch } = useQuery({
		queryKey: ["my-review-plans", user?.id],
		queryFn: () => apiRequest(base)
	});
	const [id, select] = (0, import_react.useState)(""), [coupon, edit] = (0, import_react.useState)(""), [summary, show] = (0, import_react.useState)(), [busy, lock] = (0, import_react.useState)(false), [message, tell] = (0, import_react.useState)(""), [proof, remember] = (0, import_react.useState)();
	const plan = data?.plans.find((p) => p._id === id);
	const renewal = data?.items.some((r) => r.status === "active" || r.status === "scheduled");
	function reset() {
		show(void 0);
		tell("");
	}
	async function run() {
		if (busy || !user || !plan && !proof) return;
		lock(true);
		tell("");
		let paid = proof;
		try {
			if (!paid && plan) {
				if (!summary) {
					const result = await post("/preview", {
						plan: id,
						coupon
					});
					show({
						...result,
						requestKey: crypto.randomUUID()
					});
					return;
				}
				const order = await post("/order", {
					plan: id,
					coupon,
					version: summary.version,
					requestKey: summary.requestKey
				});
				if (!order.activated) try {
					if (!await loadRazorpay()) throw new Error("Payment window unavailable.");
					paid = await openRazorpayCheckout({
						...order,
						description: plan.name,
						prefill: {
							name: user.name,
							email: user.email,
							phone: user.phone ?? ""
						}
					});
					remember(paid);
				} catch (e) {
					await post("/dismiss", {
						orderId: order.orderId,
						paymentId: e instanceof PaymentFailedError ? e.paymentId : void 0
					}).catch(() => void 0);
					show(void 0);
					throw e;
				}
			}
			if (paid) {
				await post("/verify", paid);
				remember(void 0);
			}
			show(void 0);
			select("");
			edit("");
			tell(renewal ? "Renewal confirmed. Check your next validity dates below." : "Subscription confirmed.");
		} catch (e) {
			tell(paid ? "Payment confirmation pending. Recheck this payment before paying again. Reference " + paid.razorpayPaymentId : e instanceof PaymentCancelledError ? "Checkout closed." : e instanceof PaymentFailedError ? "Payment not completed. Check your payment history." : e instanceof Error ? e.message : "Unable to complete checkout.");
		} finally {
			lock(false);
			refetch();
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-2xl font-bold",
			children: "Review & rating subscriptions"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted-foreground",
			children: "Renewals start after your current validity ends. All times are IST."
		})] }), error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			onClick: () => refetch(),
			children: "Retry loading plans"
		}) : !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading…" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: data.plans.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: busy || !!proof,
					"aria-pressed": p._id === id,
					className: "rounded-xl border bg-card p-5 text-left " + (p._id === id ? "border-brand-600 ring-1 ring-brand-600" : ""),
					onClick: () => {
						reset();
						select(p._id);
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm text-muted-foreground",
							children: [p.days, " days"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 font-semibold",
							children: p.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "my-2 text-lg font-bold",
							children: [
								money(p.pricePaise),
								" + ",
								p.gstPercent,
								"% GST"
							]
						}),
						[...p.features ?? [], ...p.benefits ?? []].map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: s
						}, i))
					]
				}, p._id))
			}),
			!data.plans.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No plans currently available." }),
			(plan || proof) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4 rounded-xl border bg-card p-5",
				children: [
					!proof && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: ["Coupon or referral code (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: coupon,
							disabled: busy,
							onChange: (e) => {
								reset();
								edit(e.target.value);
							}
						})]
					}),
					summary && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: summary.couponApplied ? "Coupon applied." : coupon ? "Driver discount retained. Coupon not used." : "The higher eligible discount applies."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", { children: [
						["Plan", summary.price],
						["Discount", -summary.reduction],
						["Wallet", -summary.walletPaise],
						["GST", summary.tax],
						["Total", summary.total]
					].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between border-b py-2 last:font-bold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: k }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: money(v) })]
					}, k)) })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: busy,
						onClick: () => void run(),
						children: busy ? "Please wait…" : proof ? "Recheck payment" : !summary ? "Review total" : summary.total ? "Pay " + money(summary.total) : renewal ? "Confirm free renewal" : "Activate at ₹0"
					}),
					summary && !proof && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: busy,
						variant: "outline",
						onClick: reset,
						children: "Refresh quote"
					})
				]
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "rounded-lg bg-muted p-3",
				children: message
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Subscription history"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => refetch(),
					children: "Refresh"
				})]
			}),
			!data.items.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No subscriptions yet." }),
			data.items.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "space-y-1 break-words rounded-xl border bg-card p-4 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-semibold",
						children: [
							i.terms?.name ?? i.plan?.name,
							" · ",
							i.status
						]
					}),
					i.startsAt && i.endsAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						date(i.startsAt),
						" – ",
						date(i.endsAt)
					] }),
					i.payment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						money(i.payment.amountPaise),
						" · ",
						i.payment.status,
						" ·",
						" ",
						i.payment.orderId,
						" ",
						i.payment.paymentId
					] })
				]
			}, i._id))
		] })]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriverLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Subscriptions, {}) });
//#endregion
export { SplitComponent as component };
