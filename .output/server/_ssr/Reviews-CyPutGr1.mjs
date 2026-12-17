import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Reviews-CyPutGr1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var tabs = {
	reviews: [
		"pending",
		"verified",
		"rejected",
		"flagged"
	],
	rides: [
		"ongoing",
		"completed",
		"pending",
		"submitted"
	],
	subscriptions: [
		"pending",
		"active",
		"scheduled",
		"expired",
		"failed",
		"cancelled"
	],
	trials: []
};
var date = (s) => s ? new Date(s).toLocaleString("en-IN", {
	timeZone: "Asia/Kolkata",
	dateStyle: "medium",
	timeStyle: "short"
}) : "—";
var field = "rounded-md border bg-card p-2 text-sm";
function Verify({ id, done }) {
	const { data, error } = useQuery({
		queryKey: ["review-detail", id],
		queryFn: () => apiRequest("/api/admin/reviews/" + id),
		gcTime: 0,
		refetchOnWindowFocus: false
	});
	const save = useMutation({
		mutationFn: (body) => apiRequest("/api/admin/reviews/" + id, {
			method: "PATCH",
			body
		}),
		onSuccess: done
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: error?.message ?? "Loading…" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "grid gap-3 rounded-lg bg-muted p-4",
		onSubmit: (e) => {
			e.preventDefault();
			const f = new FormData(e.currentTarget);
			save.mutate({
				version: data.__v ?? 0,
				status: f.get("decision"),
				flagged: f.has("flag"),
				internalRemarks: f.get("remarks")
			});
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Manual verification · ",
				data.passengerName,
				" · ",
				data.passengerMobile,
				" ",
				data.verifiedBy && " · Reviewed by " + data.verifiedBy.name
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				className: field,
				"aria-label": "Verification status",
				name: "decision",
				defaultValue: data.status,
				children: tabs.reviews.slice(0, 3).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "flag",
				type: "checkbox",
				defaultChecked: data.flagged
			}), " Flag as suspicious"] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				className: field,
				maxLength: 1e3,
				"aria-label": "Internal remarks",
				placeholder: "Private verification remarks",
				name: "remarks",
				defaultValue: data.internalRemarks
			}),
			save.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				children: save.error.message
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				disabled: save.isPending,
				children: "Save decision"
			})
		]
	});
}
function Reviews() {
	const { user } = useAuth();
	const permissions = user?.reviewPermissions ?? [];
	const can = (key) => user?.role === "admin" || permissions.includes(key);
	const sections = Object.keys(tabs).filter(can);
	if (!sections.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No review sections assigned." });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Operations, {
		sections,
		can,
		admin: user?.role === "admin"
	}, user?.id + permissions.join());
}
function Operations({ sections, can, admin }) {
	const [section, tab] = (0, import_react.useState)(sections[0]), [rideId, setRideId] = (0, import_react.useState)(""), [driver, choose] = (0, import_react.useState)(""), [status, setStatus] = (0, import_react.useState)(""), [rating, stars] = (0, import_react.useState)(""), [from, start] = (0, import_react.useState)(""), [to, end] = (0, import_react.useState)(""), [page, go] = (0, import_react.useState)(1), [id, open] = (0, import_react.useState)("");
	const params = new URLSearchParams({
		section,
		driver,
		status,
		rating,
		from,
		to,
		page: String(page),
		rideId: section === "rides" ? rideId.trim() : ""
	}).toString();
	const { data, isPending, error, refetch } = useQuery({
		queryKey: [
			"reviews",
			params,
			admin,
			sections
		],
		gcTime: 0,
		refetchInterval: section === "rides" ? 15e3 : false,
		queryFn: () => apiRequest("/api/admin/reviews?" + params)
	});
	const grant = useMutation({
		mutationFn: () => apiRequest("/api/admin/reviews/default-trial", {
			method: "POST",
			body: { driver }
		}),
		onSuccess: () => refetch()
	});
	function reset() {
		go(1);
		open("");
		grant.reset();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Review & rating"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: sections.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "capitalize",
					variant: k === section ? "default" : "outline",
					onClick: () => {
						tab(k);
						setRideId("");
						setStatus("");
						stars("");
						reset();
					},
					children: k
				}, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5",
				onChange: reset,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: field,
						"aria-label": "Driver",
						value: driver,
						onChange: (e) => choose(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All drivers"
						}), data?.drivers.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: d._id,
							children: d.name
						}, d._id))]
					}),
					section === "rides" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Exact ride ID",
						"aria-label": "Ride ID",
						maxLength: 100,
						value: rideId,
						onChange: (e) => setRideId(e.target.value)
					}),
					section !== "trials" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: field,
						"aria-label": "Status",
						value: status,
						onChange: (e) => setStatus(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All statuses"
						}), tabs[section].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: v,
							children: section === "rides" && v === "pending" ? "Pending feedback" : v
						}, v))]
					}),
					section === "reviews" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: field,
						"aria-label": "Overall rating",
						value: rating,
						onChange: (e) => stars(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All stars"
						}), [
							5,
							4,
							3,
							2,
							1
						].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: v,
							children: [v, " ★"]
						}, v))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["From · IST", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						value: from,
						onChange: (e) => start(e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Through · IST", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						value: to,
						onChange: (e) => end(e.target.value)
					})] })
				]
			}),
			section === "subscriptions" && driver && can("discount") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quote, { driver }, driver),
			section === "trials" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [
					can("grant") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						disabled: !driver || grant.isPending,
						onClick: () => grant.mutate(),
						children: [
							"Grant default trial (",
							data?.defaultRides ?? 0,
							")"
						]
					}), admin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/wahano/admin/business-rules",
						className: "underline",
						children: "Allocate extra rides"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Extend, {
						driver,
						done: () => void refetch()
					}, driver)] }),
					grant.error?.message,
					grant.isSuccess && "Trial granted",
					data?.totals && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [data.totals.allocated - data.totals.used, " rides remaining across listed grants"] })
				]
			}),
			data?.scores && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-2 lg:grid-cols-6",
				children: Object.entries(data.scores).filter(([k]) => k !== "_id").map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border bg-card p-3 capitalize",
					children: [k, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-bold",
						children: [v?.toFixed(2), " ★"]
					})]
				}, k))
			}),
			isPending ? "Loading…" : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => refetch(),
				children: [error.message, " · Retry"]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				data?.count,
				" records · Page ",
				page
			] }),
			data?.rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "space-y-2 rounded-xl border bg-card p-4 text-sm break-words",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-semibold",
					children: [
						r.driver?.name ?? "Unavailable driver",
						" · ",
						r.status ?? r.kind,
						" ",
						r.flagged && " · Flagged"
					]
				}), section === "reviews" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						r.ride?.rideId,
						" · ",
						date(r.submittedAt)
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: Object.entries(r.ratings).map(([k, v]) => k + " " + v + " ★").join(" · ") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: r.comment }),
					can("moderate") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => open(id === r._id ? "" : r._id),
						children: id === r._id ? "Close" : "Verify review"
					}),
					can("moderate") && id === r._id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Verify, {
						id,
						done: () => {
							open("");
							refetch();
						}
					})
				] }) : section === "rides" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						r.rideId,
						" · ",
						r.vehicle?.make,
						" ",
						r.vehicle?.category,
						" ·",
						" ",
						r.vehicle?.registration,
						" ·",
						" ",
						r.feedback ? r.feedback.status + " · " + r.feedback.ratings["overall"] + " ★" : r.status === "completed" ? "Pending feedback" : "In progress"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						r.start.address,
						" · ",
						date(r.startedAt),
						" → ",
						r.end?.address,
						" ·",
						" ",
						date(r.endedAt),
						" ",
						r.durationSeconds != null && r.durationSeconds + " s"
					] }),
					r.feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
							className: "cursor-pointer font-medium",
							children: [
								"Passenger feedback · ",
								date(r.feedback.submittedAt),
								" ",
								r.feedback.flagged ? "· Flagged" : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: Object.entries(r.feedback.ratings).map(([k, v]) => k + " " + v + " ★").join(" · ") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: r.feedback.comment })
					] })
				] }) : section === "subscriptions" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					r.terms?.name ?? r.plan?.name,
					" · ",
					date(r.startsAt),
					" →",
					" ",
					date(r.endsAt),
					" ·",
					" ",
					r.couponCode ? "Coupon " + r.couponCode : r.discountPercent + "% discount"
				] }), r.payments.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					p.status,
					" · ₹",
					(p.amountPaise / 100).toFixed(2),
					" · ",
					p.orderId,
					" ",
					p.paymentId,
					p.pricePaise != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block text-muted-foreground",
						children: [
							"Plan ₹",
							(p.pricePaise / 100).toFixed(2),
							" · Discount ₹",
							(p.discountPaise / 100).toFixed(2),
							" · Wallet ₹",
							(p.walletPaise / 100).toFixed(2),
							" · GST ₹",
							(p.taxPaise / 100).toFixed(2),
							" · Commission ₹",
							(p.commissionPaise / 100).toFixed(2)
						]
					})
				] }, p.orderId))] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Allocated ",
					r.allocated,
					" · Used ",
					r.used,
					" · Remaining",
					" ",
					r.allocated - r.used
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					r.assignedBy?.name ?? "System",
					" · ",
					date(r.createdAt)
				] })] })]
			}, r._id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					disabled: page === 1,
					onClick: () => go(page - 1),
					children: "Previous"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: page * 25 >= (data?.count ?? 0),
					onClick: () => go(page + 1),
					children: "Next"
				})]
			})
		]
	});
}
function Quote({ driver }) {
	const path = "/api/admin/reviews/quotes/" + driver;
	const { data, refetch, error } = useQuery({
		queryKey: ["review-offer", driver],
		queryFn: () => apiRequest(path)
	});
	const preview = useMutation({ mutationFn: (f) => apiRequest(path + "/" + f.get("plan") + "?coupon=" + encodeURIComponent(String(f.get("coupon") ?? ""))) });
	const save = useMutation({
		mutationFn: (percent) => apiRequest(path, {
			method: "PUT",
			body: { percent }
		}),
		onSuccess: () => {
			preview.reset();
			return refetch();
		}
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: error?.message ?? "Loading…" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-3 rounded-xl border bg-card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Driver discount and renewal estimate"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-wrap items-end gap-3",
				onSubmit: (e) => {
					e.preventDefault();
					save.mutate(Number(new FormData(e.currentTarget).get("percent")));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Driver discount (%)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "number",
						name: "percent",
						min: 0,
						max: 100,
						defaultValue: data.percent,
						required: true
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: save.isPending,
						children: "Save discount"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"Current discount · ",
						data.percent,
						"%"
					] }),
					save.error?.message
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-wrap gap-3",
				onChange: () => preview.reset(),
				onSubmit: (e) => {
					e.preventDefault();
					preview.mutate(new FormData(e.currentTarget));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: field,
						name: "plan",
						"aria-label": "Plan",
						required: true,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Select plan"
						}), data.plans.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: p._id,
							children: [
								p.name,
								" · ",
								p.days,
								" days"
							]
						}, p._id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "max-w-48",
						placeholder: "Optional coupon",
						name: "coupon"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						disabled: save.isPending || preview.isPending,
						children: "Preview total"
					})
				]
			}),
			preview.error?.message,
			preview.data && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: Object.entries({
				price: "Plan",
				reduction: "Discount",
				walletPaise: "Wallet",
				tax: "GST",
				total: "Payable"
			}).map(([k, v]) => v + " ₹" + ((preview.data[k] ?? 0) / 100).toFixed(2)).join(" · ") }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "The higher discount applies. A tie keeps the driver discount. Estimate only. No payment or renewal is created."
			})
		]
	});
}
function Extend({ driver, done }) {
	const [key, setKey] = (0, import_react.useState)(() => crypto.randomUUID());
	const add = useMutation({
		mutationFn: (allocated) => apiRequest("/api/admin/business-rules/trials", {
			method: "POST",
			body: {
				driver,
				allocated,
				requestKey: key
			}
		}),
		onSuccess: () => {
			setKey(crypto.randomUUID());
			done();
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-wrap gap-2",
		onSubmit: (e) => {
			e.preventDefault();
			add.mutate(Number(new FormData(e.currentTarget).get("allocated")));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				name: "allocated",
				type: "number",
				required: true,
				min: 1,
				max: 1e5,
				className: "w-36",
				"aria-label": "Extra rides",
				placeholder: "Extra rides"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				disabled: !driver || add.isPending,
				variant: "outline",
				children: "Allocate extra rides"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				role: "status",
				children: add.error?.message ?? (add.isSuccess ? "Allocated" : "")
			})
		]
	});
}
//#endregion
export { Reviews as t };
