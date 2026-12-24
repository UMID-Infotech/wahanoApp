import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Tt as CircleCheck, b as Star } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as VerifiedBadge } from "./VerifiedBadge-nXK_7zdB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ride-feedback-LJR2fnq7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var labels = {
	behaviour: "Driver behaviour",
	driving: "Driving skills",
	cleanliness: "Vehicle cleanliness",
	safety: "Passenger safety",
	punctuality: "Punctuality",
	overall: "Overall experience"
};
var path = "/api/ride-feedback";
function Feedback() {
	const [key, setKey] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		const read = () => setKey(location.hash.slice(1));
		read();
		window.addEventListener("hashchange", read);
		return () => window.removeEventListener("hashchange", read);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-screen bg-muted px-3 py-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg overflow-hidden rounded-2xl border bg-card shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "bg-brand-800 p-6 text-primary-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 font-bold tracking-widest",
					children: "WAHANO"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold",
					children: "Rate your ride"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Form, { feedbackToken: key }, key)
			})]
		})
	});
}
function Form({ feedbackToken }) {
	const [ride, set] = (0, import_react.useState)(), [error, fail] = (0, import_react.useState)(""), [busy, lock] = (0, import_react.useState)(false), [ratings, rate] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		if (!feedbackToken) return;
		let live = true;
		apiRequest("/api/ride-feedback/preview", {
			method: "POST",
			body: { feedbackToken }
		}).then((r) => {
			if (live) set(r);
		}).catch((e) => {
			if (live) fail(e.message);
		});
		return () => {
			live = false;
		};
	}, [feedbackToken]);
	if (!feedbackToken) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Scan the QR code for your completed ride." });
	if (!ride) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "status",
		children: error || "Checking your ride…"
	});
	if (ride.submitted) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 py-8 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mx-auto size-10 text-brand-600" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-bold",
				children: "Feedback received"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Thank you. This ride has already been rated." })
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "space-y-5",
		onSubmit: async (e) => {
			e.preventDefault();
			if (busy) return;
			if (Object.keys(ratings).length !== 6) {
				fail("Please rate all six categories.");
				return;
			}
			const data = new FormData(e.currentTarget);
			lock(true);
			fail("");
			try {
				await apiRequest(path, {
					method: "POST",
					body: {
						feedbackToken,
						ratings,
						...Object.fromEntries(data)
					}
				});
				set({ submitted: true });
			} catch (e) {
				fail(e instanceof Error ? e.message : "Could not send feedback.");
			} finally {
				lock(false);
			}
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b pb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-bold",
						children: [
							ride.driver,
							" ",
							ride.verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							ride.vehicle,
							" · ",
							ride.registration
						]
					}),
					ride.endedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							new Date(ride.endedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
							" ",
							"IST"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("fieldset", {
				disabled: busy,
				className: "space-y-3",
				children: Object.entries(labels).map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "group",
					"aria-label": label,
					className: "flex flex-wrap items-center justify-between gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-medium",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex",
						children: [
							1,
							2,
							3,
							4,
							5
						].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "grid size-10 place-items-center rounded-md focus-visible:ring-2",
							type: "button",
							"aria-pressed": ratings[k] === n,
							"aria-label": label + " " + n + " of 5",
							onClick: () => rate({
								...ratings,
								[k]: n
							}),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: n <= (ratings[k] ?? 0) ? "fill-brand-600 text-brand-600" : "text-muted-foreground" })
						}, n))
					})]
				}, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm",
				children: ["Comments (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					className: "mt-1 block w-full rounded-md border p-3",
					rows: 3,
					name: "comment",
					maxLength: 2e3,
					placeholder: "Avoid adding personal contact details."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Wahano may call to verify your feedback. Your name and mobile number are kept private from the driver."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm",
				children: ["Your name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					name: "passengerName",
					required: true,
					maxLength: 100,
					pattern: ".*\\S.*",
					autoComplete: "name"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm",
				children: ["Mobile number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "tel",
					name: "passengerMobile",
					inputMode: "numeric",
					required: true,
					pattern: "[6-9][0-9]{9}",
					maxLength: 10,
					placeholder: "10-digit Indian mobile number"
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "w-full",
				disabled: busy,
				children: busy ? "Sending…" : "Submit feedback"
			})
		]
	});
}
//#endregion
export { Feedback as component };
