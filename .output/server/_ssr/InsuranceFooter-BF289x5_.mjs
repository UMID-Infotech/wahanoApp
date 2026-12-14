import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { D as Phone, F as Mail, O as PhoneCall, wt as ArrowUpRight, x as ShieldCheck } from "../_libs/lucide-react.mjs";
import { a as useInsuranceText } from "./InsuranceBottomNav-B-N1ylBJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/InsuranceFooter-BF289x5_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var footer_default = {
	brand: {
		"name": {
			"hinglish": "Wahano Driver Protection",
			"hi": "Wahano ड्राइवर प्रोटेक्शन",
			"en": "Wahano Driver Protection"
		},
		"description": {
			"hinglish": "Drivers ke liye protection plans ko simple language mein samajhne, explore karne aur suitable option choose karne ka ek easy experience.",
			"hi": "ड्राइवरों के लिए सुरक्षा प्लान को आसान भाषा में समझने, देखने और उपयुक्त विकल्प चुनने का एक सरल अनुभव।",
			"en": "A simple way for drivers to understand, explore and choose available protection plans."
		}
	},
	company: {
		"name": "Wahano Mobility Solutions Private Limited",
		"email": "support@wahano.in",
		"phone": "+91-9403891081",
		"cin": "CIN - U63122UW2026PTC259730"
	},
	columns: [{
		"id": "explore",
		"title": {
			"hinglish": "Explore",
			"hi": "एक्सप्लोर करें",
			"en": "Explore"
		},
		"links": [
			{
				"label": {
					"hinglish": "Home",
					"hi": "होम",
					"en": "Home"
				},
				"href": "#wahano-safar-suraksha-home"
			},
			{
				"label": {
					"hinglish": "About",
					"hi": "हमारे बारे में",
					"en": "About"
				},
				"href": "#wahano-safar-suraksha-about"
			},
			{
				"label": {
					"hinglish": "Protection Plans",
					"hi": "सुरक्षा प्लान",
					"en": "Protection Plans"
				},
				"href": "#wahano-safar-suraksha-plans"
			}
		]
	}, {
		"id": "help",
		"title": {
			"hinglish": "Help & Learn",
			"hi": "मदद और जानकारी",
			"en": "Help & Learn"
		},
		"links": [
			{
				"label": {
					"hinglish": "Learn / Education",
					"hi": "जानें / शिक्षा",
					"en": "Learn / Education"
				},
				"href": "#wahano-safar-suraksha-education"
			},
			{
				"label": {
					"hinglish": "Common Questions",
					"hi": "आम सवाल",
					"en": "Common Questions"
				},
				"href": "#wahano-safar-suraksha-faq"
			},
			{
				"label": {
					"hinglish": "Request Callback",
					"hi": "कॉल बैक अनुरोध",
					"en": "Request Callback"
				},
				"href": "#callback-request"
			}
		]
	}],
	callback: {
		"title": {
			"hinglish": "Plan samajhne mein help chahiye?",
			"hi": "प्लान समझने में मदद चाहिए?",
			"en": "Need Help Understanding a Plan?"
		},
		"description": {
			"hinglish": "Apni details share karein aur callback request karein.",
			"hi": "अपनी जानकारी साझा करें और कॉल बैक का अनुरोध करें।",
			"en": "Share your details and request a callback."
		},
		"button": {
			"hinglish": "Call Back Request",
			"hi": "कॉल बैक अनुरोध",
			"en": "Call Back Request"
		},
		"href": "#callback-request"
	},
	disclaimer: {
		"hinglish": "Coverage, eligibility, benefits, exclusions, limits aur claims applicable plan aur policy terms ke subject mein honge. Purchase se pehle complete plan details zaroor review karein.",
		"hi": "कवरेज, पात्रता, लाभ, अपवर्जन, सीमाएं और क्लेम लागू प्लान और पॉलिसी शर्तों के अधीन होंगे। खरीदने से पहले पूरी प्लान जानकारी ज़रूर देखें।",
		"en": "Coverage, eligibility, benefits, exclusions, limits and claims are subject to the applicable plan and policy terms. Review complete plan details before purchase."
	},
	copyright: {
		"hinglish": "© {year} Wahano. All rights reserved.",
		"hi": "© {year} Wahano. सर्वाधिकार सुरक्षित।",
		"en": "© {year} Wahano. All rights reserved."
	},
	developerCredit: {
		"prefix": {
			"hinglish": "Website Design & Development by",
			"hi": "वेबसाइट डिज़ाइन एवं डेवलपमेंट",
			"en": "Website Design & Development by"
		},
		"name": "UMID Infotech",
		"url": "https://www.umidinfotech.in/"
	}
};
function InsuranceFooter() {
	const { getText } = useInsuranceText();
	const footerRef = (0, import_react.useRef)(null);
	const [isVisible, setIsVisible] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const footer = footerRef.current;
		if (!footer) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				setIsVisible(true);
				observer.disconnect();
			}
		}, { threshold: .1 });
		observer.observe(footer);
		return () => {
			observer.disconnect();
		};
	}, []);
	const scrollToSection = (href) => {
		if (!href.startsWith("#")) return;
		const element = document.querySelector(href);
		if (element) element.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	};
	const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
	const copyright = getText(footer_default.copyright).replace("{year}", String(currentYear));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		ref: footerRef,
		className: "overflow-hidden bg-slate-950 text-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_0.7fr_0.7fr_1fr] lg:gap-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `
              transition-all
              duration-700
              ease-out

              ${isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
            `,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-lg shadow-emerald-950/30",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-lg font-black tracking-[-0.025em] text-emerald-400",
									children: "WAHANO"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400",
									children: getText(footer_default.brand.name)
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 max-w-sm text-sm leading-7 text-slate-400",
								children: getText(footer_default.brand.description)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 space-y-2.5 text-sm text-slate-400",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-white",
										children: footer_default.company.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: `mailto:${footer_default.company.email}`,
										className: "flex items-center gap-2 transition-colors duration-300 hover:text-emerald-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 shrink-0 text-emerald-500" }), footer_default.company.email]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: `tel:${footer_default.company.phone.replace(/[^+\d]/g, "")}`,
										className: "flex items-center gap-2 transition-colors duration-300 hover:text-emerald-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4 shrink-0 text-emerald-500" }), footer_default.company.phone]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold tracking-wide text-slate-500",
										children: footer_default.company.cin
									})
								]
							})
						]
					}),
					footer_default.columns.map((column, columnIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `
                  transition-all
                  duration-700
                  ease-out

                  ${isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
                `,
						style: { transitionDelay: `${120 + columnIndex * 100}ms` },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-black uppercase tracking-[0.16em] text-white",
							children: getText(column.title)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-5 space-y-3",
							children: column.links.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => scrollToSection(link.href),
								className: "group flex items-center gap-1.5 text-left text-sm text-slate-400 transition-colors duration-300 hover:text-emerald-400",
								children: [getText(link.label), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-3 w-3 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" })]
							}, link.href))
						})]
					}, column.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `
              transition-all
              duration-700
              delay-300
              ease-out

              ${isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
            `,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-[22px] border border-white/10 bg-white/[0.05] p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/15 text-emerald-400",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "h-5 w-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-4 text-sm font-black leading-6 text-white",
									children: getText(footer_default.callback.title)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs leading-5 text-slate-400",
									children: getText(footer_default.callback.description)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => scrollToSection(footer_default.callback.href),
									className: "mt-5 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-black text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-500",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "h-3.5 w-3.5" }), getText(footer_default.callback.button)]
								})
							]
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `
            mt-12
            rounded-2xl
            border
            border-white/10
            bg-white/[0.03]
            px-5
            py-4

            transition-all
            duration-700
            delay-400
            ease-out

            ${isVisible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}
          `,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mt-0.5 h-4 w-4 shrink-0 text-emerald-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] leading-5 text-slate-500 sm:text-xs sm:leading-6",
						children: getText(footer_default.disclaimer)
					})]
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border-t border-white/10 bg-black/20",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-slate-400",
							children: copyright
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/privacy-policy",
							className: "inline-flex min-h-11 w-fit items-center text-xs font-semibold text-slate-300 underline underline-offset-4 hover:text-emerald-300",
							children: getText({
								hinglish: "Privacy Policy",
								hi: "गोपनीयता नीति",
								en: "Privacy Policy"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden text-xs text-slate-700 sm:inline",
							children: "•"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-slate-400",
							children: [
								getText(footer_default.developerCredit.prefix),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: footer_default.developerCredit.url,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "font-black text-emerald-400 transition-colors duration-300 hover:text-emerald-300",
									children: footer_default.developerCredit.name
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => scrollToSection("#wahano-safar-suraksha-home"),
					className: "w-fit text-xs font-bold text-slate-500 transition-colors duration-300 hover:text-emerald-400",
					children: getText(footer_default.backToTop)
				})]
			})
		})]
	});
}
//#endregion
export { InsuranceFooter as t };
