import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { B as MessagesSquare, It as Calculator, Vt as BadgeIndianRupee, bt as Clock3, i as Wallet, it as History } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { n as ConfirmAction, r as PagedList } from "./AdminControls-BbaBBjuF.mjs";
import { n as stamp, t as select } from "./accessFormat-Bq2UkExd.mjs";
import { r as getUsers } from "./userService-DSZtf-nY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/business-rules-GlBWm-X5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var base = "/api/admin/business-rules";
var tabs = {
	commission: "Commission",
	wallet: "Wallet",
	review: "Review & rating",
	history: "Change history"
};
var icons = {
	commission: BadgeIndianRupee,
	wallet: Wallet,
	review: MessagesSquare,
	history: History
};
var labels = {
	agentPaise: "Agent per sale (₹)",
	franchisePaise: "Franchise per sale (₹)",
	target: "Franchise monthly target",
	aboveTargetPaise: "Franchise after target (₹)",
	spendPaise: "Eligible spend (₹)",
	coins: "Coins earned",
	coinPaise: "Value per coin (₹)",
	unlockMonths: "Unlock after (months)",
	minCoins: "Minimum coins to redeem",
	maxPercent: "Maximum redemption (%)",
	expiryMonths: "Expiry after unlock (months)",
	autoRedeem: "Automatic redemption",
	dailyReviews: "Daily reviews per driver",
	perRide: "Reviews per ride",
	visibilityMinutes: "Visibility delay (minutes)",
	trialRides: "Default trial rides"
};
var factor = (k) => k.endsWith("Paise") ? 100 : 1;
var cash = (p) => "₹" + (p / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
var show = (k, v) => v === void 0 ? "—" : typeof v === "boolean" ? v ? "On" : "Off" : factor(k) === 100 ? cash(v) : k === "expiryMonths" && !v ? "Never" : v;
var card = "min-w-0 space-y-5 rounded-2xl border bg-surface p-5 shadow-sm";
function BusinessRules() {
	const [tab, setTab] = (0, import_react.useState)("commission"), [code, setCode] = (0, import_react.useState)(""), [data, setData] = (0, import_react.useState)(), [message, setMessage] = (0, import_react.useState)(""), [error, setError] = (0, import_react.useState)("");
	async function load() {
		const d = await apiRequest(base);
		setData(d);
		setCode((c) => c || d.services.find((s) => s.code === "SAFAR_SURAKSHA")?.code || d.services[0]?.code || "");
	}
	(0, import_react.useEffect)(() => {
		load().catch((e) => setError(e.message));
	}, []);
	async function saved(text) {
		setMessage(text);
		await load();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Business rules"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-copy-600",
				children: "Manage rates and limits for future purchases. All dates use Indian Standard Time."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: Object.keys(tabs).map((k) => {
					const Icon = icons[k];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						"aria-pressed": tab === k,
						variant: tab === k ? "default" : "outline",
						onClick: () => {
							setTab(k);
							setMessage("");
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {}), tabs[k]]
					}, k);
				})
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "rounded-xl bg-success-50 p-3 text-sm text-success-800",
				children: message
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				children: error
			}) : !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading rules…" }) : tab === "history" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Changes, { data }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				tab === "commission" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-wrap items-center gap-3 text-sm font-medium",
					children: ["Service", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "h-10 rounded-lg border bg-surface px-3 text-sm max-w-full",
						value: code,
						onChange: (e) => {
							setCode(e.target.value);
							setMessage("");
						},
						children: data.services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: s.code,
							children: s.name
						}, s.code))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Editor, {
					data,
					scope: tab,
					code: tab === "commission" ? code : "",
					saved
				}, tab + code + data.version),
				tab === "review" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trials, {
					data,
					saved
				})
			] })
		]
	});
}
function Editor({ data, scope, code, saved }) {
	const reviewCommission = scope === "commission" && code === "REVIEW_RATING";
	const rows = data.history.filter((r) => r.scope === scope && (!reviewCommission && !r.serviceCode || r.serviceCode === code)).sort((a, b) => Date.parse(b.effectiveAt) - Date.parse(a.effectiveAt) || b.version - a.version);
	const active = rows.find((r) => r.effectiveAt <= data.now), future = rows.find((r) => r.effectiveAt > data.now);
	const [timing, setTiming] = (0, import_react.useState)("now"), [busy, setBusy] = (0, import_react.useState)(false), [confirm, setConfirm] = (0, import_react.useState)(false), [error, setError] = (0, import_react.useState)("");
	const unconfigured = reviewCommission && !active;
	const initial = active?.values ?? (unconfigured ? {} : data.defaults[scope]);
	const emptyDraft = Object.fromEntries(Object.keys(data.defaults[scope]).map((key) => [key, ""]));
	const fields = (values) => Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(typeof v === "boolean" ? v : v / factor(k))]));
	const [draft, setDraft] = (0, import_react.useState)(unconfigured ? emptyDraft : fields(initial));
	const values = Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, key === "autoRedeem" ? value === "true" : value === "" ? null : factor(key) === 100 ? Math.round(Number(value) * 100) : Number(value)]));
	const original = timing === "next" && future ? future.values : initial;
	const changes = Object.keys(values).filter((k) => original[k] !== values[k]);
	const description = changes.map((k) => labels[k] + " · " + show(k, original[k]) + " → " + show(k, values[k] ?? void 0)).join(" | ");
	async function submit() {
		setBusy(true);
		setError("");
		try {
			await apiRequest(base, {
				method: "PUT",
				body: {
					version: data.version,
					scope,
					serviceCode: code,
					timing,
					values
				}
			});
			await saved(timing === "now" ? "New rules are active." : "Rules scheduled for the first of next month, 12:00 AM IST.");
		} catch (e) {
			setError(e.message);
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid items-start gap-5 xl:grid-cols-[1.55fr_1fr]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: card,
			onSubmit: (e) => {
				e.preventDefault();
				setConfirm(true);
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-lg font-bold",
						children: [tabs[scope], " rules"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800",
						children: unconfigured ? "Not configured" : "Active · v" + (active?.version ?? 0)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-copy-600",
					children: scope === "commission" ? "Only verified paid sales qualify. Each franchise starts a new count on the 1st of every month. Agent rates stay flat." : scope === "wallet" ? "Shared across all services. Enter 0 for no minimum or no expiry." : "These settings apply when the review service is enabled."
				}),
				reviewCommission && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-copy-600",
					children: "Review subscription rates are independent of Safar Suraksha. Saving a rule does not issue a payout. Passenger ratings never earn commission."
				}),
				future && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg bg-warning-50 p-3 text-sm text-warning-800",
					children: [
						"Version ",
						future.version,
						" takes effect on ",
						stamp(future.effectiveAt),
						". Choose next month to edit that scheduled version."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: Object.keys(data.defaults[scope]).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-2 text-sm font-medium",
						children: [labels[k], k === "autoRedeem" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: draft[k],
							className: select,
							onChange: (e) => setDraft({
								...draft,
								[k]: e.target.value
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "true",
								children: "Enabled"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "false",
								children: "Disabled"
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							required: true,
							type: "number",
							min: [
								"minCoins",
								"expiryMonths",
								"visibilityMinutes",
								"trialRides",
								"unlockMonths"
							].includes(k) ? 0 : k === "coinPaise" || k === "spendPaise" ? .01 : 1,
							max: k === "maxPercent" ? 100 : void 0,
							step: 1 / factor(k),
							value: draft[k],
							onChange: (e) => setDraft({
								...draft,
								[k]: e.target.value
							})
						})]
					}, k))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3 border-t pt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-wrap items-center gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock3, { className: "size-4" }),
							"Effective",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: select,
								value: timing,
								onChange: (e) => {
									const v = e.target.value;
									if (future) setDraft(v === "next" ? fields(future.values) : unconfigured ? emptyDraft : fields(initial));
									setTiming(v);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "now",
									children: "Immediately"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "next",
									children: "Next month"
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: busy || Object.values(draft).includes("") || !changes.length || scope === "commission" && !code,
						children: "Save rules"
					})]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-sm text-danger-700",
					children: error
				}),
				confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmAction, {
					title: timing === "now" ? "Apply rules immediately?" : "Schedule for next month?",
					description,
					action: "Confirm",
					close: () => setConfirm(false),
					confirm: () => {
						setConfirm(false);
						submit();
					}
				})
			]
		}), Object.values(draft).includes("") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Enter all rates and the monthly target to preview commission."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, {
			scope,
			json: JSON.stringify(values)
		})]
	});
}
function Preview({ scope, json }) {
	const [ordinal, setOrdinal] = (0, import_react.useState)("101"), [price, setPrice] = (0, import_react.useState)("1999"), [discount, setDiscount] = (0, import_react.useState)("200"), [available, setAvailable] = (0, import_react.useState)("0");
	const [result, setResult] = (0, import_react.useState)(), [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (scope === "review") return;
		let live = true;
		const t = setTimeout(() => {
			apiRequest("/api/admin/business-rules/preview", {
				method: "POST",
				body: {
					scope,
					values: JSON.parse(json),
					ordinal: Number(ordinal),
					price: Math.round(Number(price) * 100),
					discount: Math.round(Number(discount) * 100),
					available: Number(available)
				}
			}).then((r) => {
				if (live) {
					setResult(r);
					setError("");
				}
			}).catch((e) => {
				if (live) setError(e.message);
			});
		}, 220);
		return () => {
			live = false;
			clearTimeout(t);
		};
	}, [
		scope,
		json,
		ordinal,
		price,
		discount,
		available
	]);
	const review = JSON.parse(json);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: card,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "flex items-center gap-2 font-bold",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calculator, { className: "size-5 text-primary" }), "Live preview"]
		}), scope === "review" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Daily limit per driver · ", review.dailyReviews] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Per ride · ", review.perRide] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Visible after ",
					review.visibilityMinutes,
					" minutes"
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Trial · ",
					review.trialRides,
					" rides"
				] })
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			scope === "commission" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "grid gap-2 text-sm",
				children: ["Monthly sale number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "number",
					min: 1,
					value: ordinal,
					onChange: (e) => setOrdinal(e.target.value)
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1",
						children: ["Price before GST (₹)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							min: 0,
							value: price,
							onChange: (e) => setPrice(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1",
						children: ["Coupon discount (₹)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							min: 0,
							value: discount,
							onChange: (e) => setDiscount(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1",
						children: ["Available coins", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							min: 0,
							value: available,
							onChange: (e) => setAvailable(e.target.value)
						})]
					})
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-danger-700",
				children: error
			}) : result && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-live": "polite",
				className: "space-y-3 rounded-xl bg-gradient-to-br from-brand-600 to-brand-900 p-5 text-paper",
				children: scope === "commission" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Agent ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: "float-right",
						children: cash(result.agent)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Franchise",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
							className: "float-right",
							children: cash(result.franchise)
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "border-t border-paper/30 pt-3 text-xs",
						children: ["Commission for sale #", ordinal]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xl font-bold",
						children: [result.credit, " coins earned"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							result.spent,
							" redeemed · ",
							result.remaining,
							" remaining"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: ["Unlocks ", stamp(result.unlock)]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: result.expires ? "Expires " + stamp(result.expires) : "No expiry"
					})
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-copy-600",
				children: scope === "wallet" ? "GST, coupon discounts and redeemed value do not earn coins. Preview only." : "Customer discounts do not change commission."
			})
		] })]
	});
}
function Changes({ data }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: card,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-bold",
			children: "Rule versions"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
			rows: data.history,
			empty: "No rule changes yet.",
			children: (rows) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y",
				children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 py-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								"v",
								r.version,
								" · ",
								tabs[r.scope],
								" ",
								data.services.find((s) => s.code === r.serviceCode)?.name ?? r.serviceCode
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-primary",
								children: [
									r.effectiveAt > data.now ? "Scheduled" : "Effective",
									" ",
									stamp(r.effectiveAt),
									" IST"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-copy-600",
							children: [
								r.by?.name ?? "System",
								" ·",
								" ",
								stamp(r.createdAt ?? r.effectiveAt),
								" IST"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-2 sm:grid-cols-2",
							children: Object.keys(r.values).filter((k) => r.previous?.[k] !== r.values[k]).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg bg-brand-50 p-2",
								children: [
									labels[k],
									" · ",
									show(k, r.previous?.[k]),
									" →",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: show(k, r.values[k]) })
								]
							}, k))
						})
					]
				}, r.scope + r.version))
			})
		})]
	});
}
function Trials({ data, saved }) {
	const [drivers, setDrivers] = (0, import_react.useState)([]), [driver, setDriver] = (0, import_react.useState)(""), [count, setCount] = (0, import_react.useState)("1"), [error, setError] = (0, import_react.useState)(""), [confirm, setConfirm] = (0, import_react.useState)(false), [busy, setBusy] = (0, import_react.useState)(false), [key, setKey] = (0, import_react.useState)(() => crypto.randomUUID());
	(0, import_react.useEffect)(() => {
		getUsers().then((users) => setDrivers(users.filter((r) => r.role === "driver" && r.status === "active" && !r.blockedAt))).catch((e) => setError(e.message));
	}, []);
	async function grant() {
		setBusy(true);
		setError("");
		try {
			await apiRequest("/api/admin/business-rules/trials", {
				method: "POST",
				body: {
					driver,
					allocated: Number(count),
					requestKey: key
				}
			});
			setKey(crypto.randomUUID());
			await saved("Trial rides allocated.");
		} catch (e) {
			setError(e.message);
		} finally {
			setBusy(false);
		}
	}
	const items = data.grants.filter((g) => !driver || g.driver?._id === driver);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: card,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-bold",
				children: "Additional trial rides"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-wrap items-end gap-3",
				onSubmit: (e) => {
					e.preventDefault();
					setConfirm(true);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid min-w-0 flex-1 gap-2 text-sm",
						children: ["Driver", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							required: true,
							className: select + " min-w-0",
							value: driver,
							onChange: (e) => setDriver(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Choose driver"
							}), drivers.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: d._id,
								children: [
									d.name,
									" · ",
									d.phone || d.email
								]
							}, d._id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid w-24 gap-2 text-sm",
						children: ["Rides", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							required: true,
							min: 1,
							max: 1e5,
							value: count,
							onChange: (e) => setCount(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: !driver || busy,
						children: "Add rides"
					})
				]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				children: error
			}),
			confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmAction, {
				title: "Grant additional rides?",
				description: drivers.find((d) => d._id === driver)?.name + " · " + count + " extra trial rides, effective now.",
				action: "Confirm",
				close: () => setConfirm(false),
				confirm: () => {
					setConfirm(false);
					grant();
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold",
				children: "Allocation history"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
				rows: items,
				empty: "No trial allocations.",
				children: (rows) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y",
					children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-between gap-2 py-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								r.driver?.name ?? "Former driver",
								" · ",
								r.kind
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								r.used,
								" of ",
								r.allocated,
								" used"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-copy-600",
								children: [
									r.assignedBy?.name ?? "System",
									" · ",
									stamp(r.createdAt),
									" IST"
								]
							})
						]
					}, r._id))
				})
			}, driver)
		]
	});
}
//#endregion
export { BusinessRules as component };
