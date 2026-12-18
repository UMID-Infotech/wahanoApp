import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Bt as BookOpen, C as ShieldCheck, E as Search, Gt as ArrowRight, Nt as ChartColumn, Pt as Car, S as SlidersHorizontal, St as ClipboardList, Tt as CircleQuestionMark, V as MessageSquareText, Vt as Banknote, X as LayoutDashboard, Z as Layers, _ as Tags, dt as FileText, et as Info, f as UserPlus, g as Ticket, i as Wallet, nt as Image, o as Video, p as UserCog, s as Users, y as Store } from "../_libs/lucide-react.mjs";
import { n as SheetContent, o as SheetTitle, r as SheetDescription, s as SheetTrigger, t as Sheet } from "./sheet-BV1RdD2G.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Tutorials-At3RfDua.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var groups = [
	{
		title: "Overview",
		links: [
			{
				label: "Dashboard",
				path: "/admin/dashboard",
				icon: LayoutDashboard
			},
			{
				label: "Tutorials",
				path: "/admin/tutorials",
				icon: BookOpen
			},
			{
				label: "Business rules",
				path: "/admin/business-rules",
				icon: SlidersHorizontal
			},
			{
				label: "Complaints & support",
				path: "/admin/complaints",
				icon: ClipboardList
			},
			{
				label: "Enquiries",
				path: "/admin/enquiries",
				icon: MessageSquareText
			}
		]
	},
	{
		title: "Review & Rating",
		links: [{
			label: "Plans & pricing",
			path: "/admin/review-plans",
			icon: Tags
		}, {
			label: "Review operations",
			path: "/admin/reviews",
			icon: ClipboardList
		}]
	},
	{
		title: "People",
		links: [
			{
				label: "Users",
				path: "/admin/users",
				icon: Users
			},
			{
				label: "Driver wallets",
				path: "/admin/wallets",
				icon: Wallet
			},
			{
				label: "Drivers",
				path: "/admin/driver-directory",
				icon: Car
			},
			{
				label: "Agents",
				path: "/admin/agents",
				icon: UserCog
			},
			{
				label: "Registration requests",
				path: "/admin/registrations",
				icon: UserPlus
			},
			{
				label: "Franchises",
				path: "/admin/franchises",
				icon: Store
			},
			{
				label: "Partner enquiries",
				path: "/admin/agent-requests",
				icon: ClipboardList
			}
		]
	},
	{
		title: "Sales & services",
		links: [
			{
				label: "Partner commissions",
				path: "/admin/partner-commissions",
				icon: Wallet
			},
			{
				label: "Payments",
				path: "/admin/payments",
				icon: Banknote
			},
			{
				label: "Purchases",
				path: "/admin/drivers",
				icon: Car
			},
			{
				label: "Withdrawals",
				path: "/admin/withdraw-requests",
				icon: Banknote
			},
			{
				label: "Coupons",
				path: "/admin/coupons",
				icon: Ticket
			},
			{
				label: "Coupon usage",
				path: "/admin/coupon-usage",
				icon: ChartColumn
			},
			{
				label: "Manage services",
				path: "/admin/services",
				icon: Layers
			},
			{
				label: "Safar Suraksha plans",
				path: "/admin/wahano-safar-suraksha-plans",
				icon: ShieldCheck
			}
		]
	},
	{
		title: "Website",
		links: [
			{
				label: "About us",
				path: "/admin/about",
				icon: Info
			},
			{
				label: "FAQs",
				path: "/admin/faqs",
				icon: CircleQuestionMark
			},
			{
				label: "Promotional banners",
				path: "/admin/banners",
				icon: Image
			},
			{
				label: "Instructions & benefits",
				path: "/admin/instructions",
				icon: BookOpen
			},
			{
				label: "Terms & conditions",
				path: "/admin/terms",
				icon: FileText
			},
			{
				label: "Education videos",
				path: "/admin/education",
				icon: Video
			},
			{
				label: "Categories",
				path: "/admin/categories",
				icon: Tags
			}
		]
	}
];
function currentPage(path) {
	if (path.startsWith("/admin/partners/")) path = "/admin/partner-commissions";
	for (const group of groups) {
		const link = group.links.find((item) => path === item.path || path.startsWith(item.path + "/"));
		if (link) return {
			group: group.title,
			link
		};
	}
	return {
		group: groups[0].title,
		link: groups[0].links[0]
	};
}
var entries = {
	"/admin/dashboard": [
		"Read your business reports",
		"Start with All Services, select a date range and narrow the results by service. In Sales, filter by source, partner or status. Open a transaction or export the CSV.",
		"Overview shows totals. Finance explains profit. Partners ranks sales. Reviews and Operations show activity and work awaiting action.",
		"Dates use IST. Verified sales use the payment date. Other attempts use their creation date. Check the labels on current balances and snapshot cards."
	],
	"/admin/business-rules": [
		"Change commission, wallet or review rules",
		"Choose a service and rule. Note the current values, enter the proposed values and check the preview before saving.",
		"The new version applies to eligible transactions from its effective date. Reconcile earlier sales against their recorded rules.",
		"Check whether each field expects rupees, coins, a percentage or a count. If the preview looks wrong, stop before saving."
	],
	"/admin/complaints": [
		"Resolve or reopen a complaint",
		"Filter by service and status. Read the history. Move an Open case to Under Review, then In Progress. Add resolution remarks when marking it Resolved.",
		"A resolved case can be closed or moved back to In Progress. Closed is final. Drivers receive status updates. Staff notes remain private.",
		"If another administrator has changed the case, refresh and review the latest history before acting."
	],
	"/admin/enquiries": [
		"Assign a callback",
		"Select All Services. Open the enquiry, assign an owner and record the call outcome in the follow-up.",
		"The assignment identifies who should call. Follow-up notes help the next person continue the conversation.",
		"Callback enquiries have no service link. Check the phone number and recent notes before creating another record."
	],
	"/admin/review-plans": [
		"Price a review subscription",
		"Choose the duration. Review selling price, purchase cost, GST, benefits and availability. Save the plan.",
		"Validity sets the subscription period. Existing subscriptions retain the terms captured at purchase.",
		"Check the invoice before entering the cost. A blank cost is unknown. Zero means the service cost nothing."
	],
	"/admin/reviews": [
		"Review ratings and flagged feedback",
		"Choose Review & Rating. Open a pending or flagged review. Check the ride and feedback before taking a moderation action.",
		"The status shows where the review is in the process. The verified rating and total review count measure different things.",
		"If an action is missing, check the current status and the permissions assigned to the sub-admin."
	],
	"/admin/users": [
		"Manage account access",
		"Select Create sub-admin in Accounts. Enter a unique email and initial password. Check only required features. Select a view permission first to unlock related actions. Save, then filter by Sub-Admin to edit or deactivate access.",
		"New staff have no access by default. Permission changes end active sessions. Service editing includes plan pricing. Sales and commission summaries are read-only. Blocked users cannot sign in. Review changes in Admin activity.",
		"For sign-in issues, check the account status, blocked numbers and email. For an administrator, see Forgot Password."
	],
	"/admin/wallets": [
		"Reconcile a driver’s wallet",
		"Open the ledger and match credits, redemptions and expired coins to the relevant purchase.",
		"The minimum balance, coin value and redemption cap determine how much of the available balance can be applied.",
		"Issued coins may still be locked. Check the unlock date and any temporary checkout reservation."
	],
	"/admin/driver-directory": [
		"Verify a driver and manage the Verified badge",
		"Open the driver profile and inspect the documents. Complete your manual checks before marking the driver Verified.",
		"The badge displays on the verified profile. If a fee applies, create a separate service payment request in Payments.",
		"If a request is missing, check badge requests and mobile visibility in Manage services. Payment alone does not grant a badge."
	],
	"/admin/agents": [
		"Create an agent account",
		"Open Add Agent. Verify the name, unique phone number, email, location and role. Review the referral coupon before saving.",
		"An active agent can access the screens assigned to their role. The coupon links eligible sales to that agent.",
		"If the account already exists, check the user record and coupon owner before trying again."
	],
	"/admin/registrations": [
		"Review franchise registrations",
		"Open a pending request. Verify contact details and location. Check for an existing partner before deciding.",
		"After approval, check the partner’s account status and access.",
		"Match the phone or email to the existing partner to avoid a duplicate account."
	],
	"/admin/franchises": [
		"Check franchise performance",
		"Open a franchise record. Check contact details, status and sales. Select the same reporting period in Dashboard → Partners.",
		"Sales show business volume. Partner commissions show earnings.",
		"For a missing sale, check the referral, payment verification and service filter."
	],
	"/admin/agent-requests": [
		"Follow up on a partner enquiry",
		"Choose All Services. Open the enquiry and record Connected or Not connected after the call. Add a note when connected.",
		"The latest follow-up tells the team what happened on the call.",
		"An enquiry does not approve an account. Check Registration requests separately."
	],
	"/admin/partner-commissions": [
		"Reconcile partner earnings",
		"Choose a service, partner and month. Match verified sales to referrals and the applicable rule. Check each paid amount against its payout.",
		"Safar agents earn a fixed amount per eligible sale. Franchises earn the base rate through the monthly target and the higher rate on subsequent sales. Outstanding = earned − paid.",
		"Free and unverified orders earn no commission. Check the separate rule version for review sales."
	],
	"/admin/payments": [
		"Check a payment and its recorded cost",
		"Search by order ID. Check the service, amount, gateway status and Recorded cost. The CSV lists the cost in Cost INR.",
		"Successful indicates verified collection. Free means nothing was payable. Pending and unverified attempts do not count as collections.",
		"If cost is blank, open Dashboard → Finance → Update missing cost. Check gateway evidence before asking for a second payment."
	],
	"/admin/drivers": [
		"Check a purchase and service activation",
		"Select Safar Suraksha. Open the application and compare the payment, plan, Lawyered response and coverage dates.",
		"A confirmed purchase may still be awaiting provider confirmation. Activation and expiry determine the coverage period.",
		"If sync fails, check the error and provider plan mapping. Verify existing coverage before retrying."
	],
	"/admin/withdraw-requests": [
		"Approve and record a withdrawal",
		"Match the request to the partner, sale, bank details and commission. Approve it. After the transfer, record the unique transaction reference and payment date.",
		"Approved authorizes the payout. Paid records the transfer and updates outstanding commission.",
		"If the reference is duplicated or the amount differs, reconcile the bank record before proceeding."
	],
	"/admin/coupons": [
		"Issue a coupon",
		"Check the code, service, discount, validity, usage limits and partner. Save and preview an eligible checkout.",
		"The coupon reduces the sale price. A referral coupon can also determine which partner receives credit.",
		"If a code fails, check expiry, active status, eligible service and remaining uses."
	],
	"/admin/coupon-usage": [
		"Verify coupon usage",
		"Filter by code and service. Match the order, discount and partner to the payment record.",
		"The number of uses and the total rupee discount are different measures. Check earnings under Partner commissions.",
		"Match the dates and order status. The discount has already been deducted from net revenue."
	],
	"/admin/services": [
		"Add, edit or pause a service",
		"Enter the name and review the generated code and slug. Set the description, display order and website and app visibility. Add price, cost, GST and validity for a fixed offer.",
		"The slug controls the public URL. The code identifies the service in integrations. For plan-based services, edit the plan. Turn off Allow new purchases to pause sales.",
		"Coming soon also pauses sales. Keep existing customer access in mind. Protected codes and slugs may be locked."
	],
	"/admin/wahano-safar-suraksha-plans": [
		"Set Safar plan prices and validity",
		"Edit the plan. Enter the selling price, purchase cost, GST and validity. Verify the provider mapping and website availability.",
		"The selling price is the customer’s base price. Purchase cost is what WAHANO pays. GST is tax.",
		"A price edit does not fill historical costs. Use Finance to record verified costs for older orders."
	],
	"/admin/about": [
		"Edit the About section",
		"Update the text, image and button destination. Save and test the button on the public website.",
		"The button takes visitors to the chosen section.",
		"If it leads nowhere, check whether the destination section is visible."
	],
	"/admin/faqs": [
		"Publish a frequently asked question",
		"Choose the service, write a clear question and short answer, then verify order and visibility before saving.",
		"The question appears on the selected service page when published.",
		"If it appears in the wrong place, check the service assignment and display order."
	],
	"/admin/banners": [
		"Publish a promotional banner",
		"Check the service, image, destination URL and display order. Verify visibility on desktop and mobile.",
		"Selecting the banner opens its configured destination.",
		"For a broken link, verify the public URL and availability of the target service."
	],
	"/admin/instructions": [
		"Explain instructions and benefits",
		"Choose the service and describe eligibility, benefits and steps to use it. Save and check the public view.",
		"Customers can see how that service works.",
		"Compare every published benefit with the terms of the actual plan."
	],
	"/admin/terms": [
		"Publish service terms",
		"Select the service, compare the existing terms with the approved wording and save the update.",
		"Confirm the new wording on the public service page.",
		"If the wrong terms appear, check the selected service and public slug."
	],
	"/admin/education": [
		"Publish an education video",
		"Check the title, category and video source. Save and test playback in the public education section.",
		"The category determines which tab lists the video.",
		"Check the source URL, viewing permissions and category visibility if playback fails."
	],
	"/admin/categories": [
		"Organize education categories",
		"Review each category name and language label. Save and check the video form and public tab.",
		"A category groups related videos under one tab.",
		"Review linked videos before removing a category."
	]
};
var guides = groups.flatMap((g) => [...g.links].flatMap((l) => l.path === "/admin/tutorials" ? [] : [{
	label: l.label,
	group: g.title,
	path: l.path,
	content: entries[l.path]
}]));
var extra = [
	{
		label: "Finance · Gross profit",
		group: "Overview",
		path: "/admin/dashboard",
		content: [
			"Understand gross profit, margin and missing costs",
			"In Dashboard → Finance, select a service and date range. Net revenue equals base sales less coupons and wallet discounts, excluding GST. Estimated gross profit equals net revenue less procurement and earned commission.",
			"For ₹1,000 in sales, a ₹100 coupon and ₹50 wallet discount leave ₹850 net. Subtract ₹400 cost and ₹100 commission for ₹350 profit. Margin is ₹350 ÷ ₹850 × 100 = 41.18%. Gateway fees and other expenses are excluded.",
			"If any order lacks a cost, the subtotal covers known orders only. Profit and margin stay pending. Use Update missing cost to review the affected orders."
		]
	},
	{
		label: "Login · Forgot Password",
		group: "Access",
		path: "/admin/users",
		content: [
			"Reset a staff or partner password",
			"Use /wahano/admin/login for administrators and sub-admins, /wahano/agent/login for agents or /wahano/franchise/login for franchises. Choose Forgot Password and enter your own registered email. Open the latest link and enter the same new password in both fields. Use each eye icon to check your entry.",
			"The single-use link expires in 15 minutes. Resetting the password ends previous sessions.",
			"Check spam and the registered address. Local delivery requires SMTP opt-in. Never share your reset link."
		]
	},
	{
		label: "Email notifications",
		group: "Operations",
		path: "/admin/users",
		content: [
			"Understand email alerts",
			"Read the service and event in the subject. Verify the reference in Payments or Purchases.",
			"Admin alerts go to the configured inbox. Demo business alerts are simulated. Eligible active plans receive a renewal reminder in the last 30 days.",
			"If a message is missing, check the actual transaction before acting. Do not repeat a payment or approval just to trigger an email."
		]
	},
	{
		label: "Missing purchase costs",
		group: "Finance",
		path: "/admin/dashboard",
		content: [
			"Record a historical procurement cost",
			"Select a service and period in Dashboard → Finance. Choose Update missing cost. Match each reference to a supplier record. Enter rupees per order or use Fill blank costs for one plan. Check each date and override individual amounts when rates changed.",
			"Leave unknown costs blank. Confirm any genuine zero, enter the invoice reference and preview the subtotal. Save & recalculate records the administrator, time and reason separately from the original sale. Check Cost history and the refreshed report.",
			"Save up to 100 orders at once. If another administrator saved first, reopen the list. Never substitute today’s plan price or zero for an unknown cost. Contact support if a saved correction is wrong."
		]
	}
];
var all = [
	guides[0],
	...extra,
	...guides.slice(1)
];
function Steps({ guide }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5 text-sm leading-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "text-base font-semibold",
			children: guide.content[0]
		}), [
			"Steps",
			"Expected result",
			"Troubleshooting"
		].map((heading, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: i === 2 ? "rounded-xl bg-muted p-4" : "",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
				className: "font-semibold text-primary",
				children: heading
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1",
				children: guide.content[i + 1]
			})]
		}, heading))]
	});
}
function PageHelp({ path }) {
	const guide = guides.find((g) => g.path === path);
	if (!guide) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
		"aria-label": "Section help",
		title: "Section help",
		className: "mx-1 shrink-0 rounded-lg p-2 text-primary hover:bg-muted",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { size: 19 })
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
		className: "overflow-y-auto space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: guide.label }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "WAHANO · Admin tutorial" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Steps, { guide }),
			path === "/admin/dashboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
				className: "cursor-pointer font-semibold text-primary",
				children: "Finance · Gross profit"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Steps, { guide: extra[0] })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				className: "text-sm font-semibold text-primary",
				to: "/admin/tutorials",
				children: "All tutorials →"
			})
		]
	})] });
}
function Tutorials() {
	const [query, setQuery] = (0, import_react.useState)("");
	const [selected, select] = (0, import_react.useState)(all[0]);
	const matches = all.filter((g) => query.trim().toLowerCase().split(/\s+/).every((word) => [
		g.label,
		g.group,
		...g.content
	].join(" ").toLowerCase().includes(word)));
	const guide = matches.includes(selected) ? selected : matches[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto max-w-6xl space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Tutorials"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-center gap-3 rounded-xl border bg-surface px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { size: 18 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "search",
					"aria-label": "Search tutorials",
					className: "min-w-0 flex-1 bg-transparent",
					placeholder: "Search a section, task or calculation",
					value: query,
					onChange: (e) => {
						setQuery(e.target.value);
						select(all[0]);
					}
				})]
			}),
			!guide ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: "No matching guide. Try “wallet” or “profit”."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-start gap-5 md:grid-cols-[17rem_1fr]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "w-full rounded-xl border bg-surface p-3 md:hidden",
						"aria-label": "Choose tutorial",
						value: guide.label,
						onChange: (e) => select(matches.find((g) => g.label === e.target.value)),
						children: matches.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: g.label }, g.label))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						"aria-label": "Tutorial topics",
						className: "hidden max-h-[65vh] overflow-y-auto rounded-xl border bg-surface p-2 md:block",
						children: matches.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							"aria-pressed": guide === g,
							className: "block w-full rounded-lg p-3 text-left text-sm hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground",
							onClick: () => select(g),
							children: g.label
						}, g.label))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "space-y-5 rounded-xl border bg-surface p-5 sm:p-7",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase tracking-wide text-muted-foreground",
								children: guide.group
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-2 text-xl font-bold",
								children: guide.label
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Steps, { guide }),
							guide === extra[1] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								children: "Login URL · /wahano/admin/login"
							}) : guide !== extra[2] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								className: "inline-flex items-center gap-2 font-semibold text-primary",
								to: guide.path,
								children: [
									"Open",
									" ",
									guide.path === "/admin/dashboard" ? "Dashboard" : guide.label,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { size: 16 })
								]
							})
						]
					})
				]
			})
		]
	});
}
//#endregion
export { groups as i, Tutorials as n, currentPage as r, PageHelp as t };
