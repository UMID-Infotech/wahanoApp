import { r as __toESM } from "../_runtime.mjs";
import { n as apiRequest } from "./api-BkJV_GZD.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useSafarSurakshaText } from "./SafarSurakshaLanguageProvider-mCBvsV-w.mjs";
import { Lt as ArrowUpRight, O as Phone, k as PhoneCall, x as ShieldCheck, z as Mail } from "../_libs/lucide-react.mjs";
import { t as SafarSurakshaHeader } from "./SafarSurakshaHeader-w-OZUsyo.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ServiceContent-RNB9pCZW.js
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
function SafarSurakshaFooter() {
	const { getText } = useSafarSurakshaText();
	const footerRef = (0, import_react.useRef)(null);
	const [isVisible, setIsVisible] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const footer = footerRef.current;
		if (!footer) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) {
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
		className: "overflow-hidden bg-footer text-paper",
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
									className: "flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-paper shadow-lg shadow-brand-950/30",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-lg font-black tracking-[-0.025em] text-brand-300",
									children: "WAHANO"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-200",
									children: getText(footer_default.brand.name)
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 max-w-sm text-sm leading-7 text-brand-200",
								children: getText(footer_default.brand.description)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 space-y-2.5 text-sm text-brand-200",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-paper",
										children: footer_default.company.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: `mailto:${footer_default.company.email}`,
										className: "flex items-center gap-2 transition-colors duration-300 hover:text-brand-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 shrink-0 text-brand-400" }), footer_default.company.email]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: `tel:${footer_default.company.phone.replace(/[^+\d]/g, "")}`,
										className: "flex items-center gap-2 transition-colors duration-300 hover:text-brand-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4 shrink-0 text-brand-400" }), footer_default.company.phone]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold tracking-wide text-brand-300",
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
							className: "text-xs font-black uppercase tracking-[0.16em] text-paper",
							children: getText(column.title)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-5 space-y-3",
							children: column.links.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => scrollToSection(link.href),
								className: "group flex items-center gap-1.5 text-left text-sm text-brand-200 transition-colors duration-300 hover:text-brand-300",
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
							className: "rounded-[22px] border border-paper/10 bg-paper/[0.05] p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/15 text-brand-300",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "h-5 w-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-4 text-sm font-black leading-6 text-paper",
									children: getText(footer_default.callback.title)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs leading-5 text-brand-200",
									children: getText(footer_default.callback.description)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => scrollToSection(footer_default.callback.href),
									className: "mt-5 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-xs font-black text-paper transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-500",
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
            border-paper/10
            bg-paper/[0.03]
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
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mt-0.5 h-4 w-4 shrink-0 text-brand-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] leading-5 text-brand-300 sm:text-xs sm:leading-6",
						children: getText(footer_default.disclaimer)
					})]
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border-t border-paper/10 bg-overlay/20",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-brand-200",
							children: copyright
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/privacy-policy",
							className: "inline-flex min-h-11 w-fit items-center text-xs font-semibold text-copy-300 underline underline-offset-4 hover:text-paper",
							children: getText({
								hinglish: "Privacy Policy",
								hi: "गोपनीयता नीति",
								en: "Privacy Policy"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden text-xs text-copy-700 sm:inline",
							children: "•"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-brand-200",
							children: [
								getText(footer_default.developerCredit.prefix),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: footer_default.developerCredit.url,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "font-black text-brand-300 transition-colors duration-300 hover:text-paper",
									children: footer_default.developerCredit.name
								})
							]
						})
					]
				})
			})
		})]
	});
}
function useWebsite() {
	return useQuery({
		queryKey: ["website-content"],
		queryFn: () => apiRequest("/api/website"),
		refetchInterval: 6e4,
		refetchOnMount: "always"
	});
}
function Promotions({ serviceId }) {
	const { data } = useWebsite();
	const { getText } = useSafarSurakshaText();
	return data?.banners.map((b) => {
		if (serviceId ? b.service !== serviceId || b.placement !== "service" : b.placement === "service") return null;
		const service = data.services.find((s) => s._id === b.service);
		if (!service) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
			className: "mx-auto my-5 max-w-6xl px-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "overflow-hidden rounded-2xl border border-brand-100 bg-paper shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("picture", { children: [b.mobileImage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
					media: "(max-width: 640px)",
					srcSet: b.mobileImage
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "max-h-96 w-full bg-brand-50 object-contain",
					src: b.image,
					alt: b.title
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold text-ink",
						children: b.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: b.link || "/services/" + service.slug,
						className: "rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-paper hover:bg-brand-hover",
						children: [
							b.cta || getText({
								en: "View details",
								hi: "विवरण देखें",
								hinglish: "Details dekhein"
							}),
							" ",
							"→"
						]
					})]
				})]
			})
		}, b._id);
	}) ?? null;
}
function ServiceCopy({ slug, checkout = false }) {
	const { data } = useWebsite();
	const { getText, language } = useSafarSurakshaText();
	const service = data?.services.find((s) => slug ? s.slug === slug : s.code === "SAFAR_SURAKSHA");
	if (!service || !data) return null;
	const all = data.content.filter((c) => c.service === service._id);
	const copy = all.find((c) => c.locale === language), fallback = all.find((c) => c.locale === "en") ?? all[0];
	const blocks = [
		[getText({
			en: "Features",
			hi: "विशेषताएँ",
			hinglish: "Features"
		}), checkout ? null : copy?.features?.length ? copy.features : fallback?.features],
		[getText({
			en: "Benefits",
			hi: "लाभ",
			hinglish: "Benefits"
		}), checkout ? null : copy?.benefits?.length ? copy.benefits : fallback?.benefits],
		[getText({
			en: "Instructions",
			hi: "निर्देश",
			hinglish: "Instructions"
		}), copy?.instructions || fallback?.instructions],
		[getText({
			en: "Terms & conditions",
			hi: "नियम और शर्तें",
			hinglish: "Terms & conditions"
		}), copy?.terms || fallback?.terms]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [!checkout && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Promotions, { serviceId: service._id }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl space-y-3 px-4",
		children: [!checkout && (copy?.promotion || fallback?.promotion) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "whitespace-pre-line rounded-xl bg-brand-50 p-5 font-semibold text-brand-800",
			children: copy?.promotion || fallback?.promotion
		}), blocks.map(([title, value]) => value?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
			className: "rounded-xl border border-copy-200 bg-paper px-5 py-4 text-ink",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
				className: "cursor-pointer font-bold",
				children: title
			}), typeof value === "string" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 whitespace-pre-wrap break-words leading-7",
				children: value
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 list-disc space-y-2 pl-6",
				children: value.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: v }, i))
			})]
		}, title) : null)]
	})] });
}
function Detail({ slug }) {
	const { data, isPending, isError } = useWebsite();
	const s = data?.services.find((item) => item.slug === slug);
	const { getText } = useSafarSurakshaText();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaHeader, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "min-h-[60vh] bg-section py-10 text-ink",
			children: s ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mx-auto mb-6 max-w-5xl space-y-4 px-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						className: "text-sm text-brand-700",
						href: "/",
						children: ["← ", getText({
							en: "Home",
							hinglish: "Home",
							hi: "होम"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-bold",
						children: s.name
					}),
					s.image && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: s.image,
						className: "max-h-72 rounded-xl",
						alt: s.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: s.description }),
					s.pricePaise !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-lg font-semibold",
						children: [
							"₹",
							(s.pricePaise / 100).toLocaleString("en-IN"),
							s.gstPercent ? " + " + s.gstPercent + "% GST" : "",
							s.validityDays ? " · " + s.validityDays + " days" : ""
						]
					}),
					s.comingSoon ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Coming soon" }) : s.code === "SAFAR_SURAKSHA" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "inline-block rounded-xl bg-brand-600 px-5 py-3 font-semibold text-paper",
						href: "/wahano-safar-suraksha#wahano-safar-suraksha-plans",
						children: getText({
							en: "View plans",
							hi: "प्लान देखें",
							hinglish: "Plans dekhein"
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceCopy, { slug })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "p-10 text-center",
				children: isPending ? "Loading…" : isError ? "Unable to load service." : "Service unavailable."
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaFooter, {})
	] });
}
//#endregion
export { ServiceCopy as i, Promotions as n, SafarSurakshaFooter as r, Detail as t };
