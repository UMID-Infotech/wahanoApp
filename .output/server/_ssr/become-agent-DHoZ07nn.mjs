import { r as __toESM } from "../_runtime.mjs";
import { n as ApiError } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useSafarSurakshaText, t as SafarSurakshaLanguageProvider } from "./SafarSurakshaLanguageProvider-mCBvsV-w.mjs";
import { C as ShieldCheck, Dt as CircleAlert, Et as CircleCheck, G as Mail, Gt as ArrowRight, J as Lock, P as PhoneCall, T as Send, Ut as BadgeCheck, V as MessageSquareText, d as UserRoundPlus, l as User, st as Headset } from "../_libs/lucide-react.mjs";
import { t as SafarSurakshaHeader } from "./SafarSurakshaHeader-DOt3YN0l.mjs";
import { t as SafarSurakshaBottomNav } from "./SafarSurakshaBottomNav-DcIkNgQk.mjs";
import { i as registerAgent } from "./agentService-i5YTNkDq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/become-agent-DHoZ07nn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LIMITS = {
	nameMin: 2,
	nameMax: 100,
	emailMax: 254,
	passwordMin: 8,
	passwordMax: 72,
	messageMin: 5,
	messageMax: 1e3
};
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var PHONE_PATTERN = /^[6-9]\d{9}$/;
var COPY = {
	title: {
		hinglish: "Franchise Request Form",
		hi: "फ्रेंचाइज़ी अनुरोध फ़ॉर्म",
		en: "Franchise Request Form"
	},
	subtitle: {
		hinglish: "Apni details bharein. Wahano team aapse jald contact karegi.",
		hi: "अपनी जानकारी भरें। वाहनो टीम जल्द ही आपसे संपर्क करेगी।",
		en: "Fill in your details. The Wahano team will contact you soon."
	},
	name: {
		label: {
			hinglish: "Aapka Naam",
			hi: "आपका नाम",
			en: "Your Name"
		},
		placeholder: {
			hinglish: "Poora naam likhein",
			hi: "अपना पूरा नाम लिखें",
			en: "Enter your full name"
		}
	},
	email: {
		label: {
			hinglish: "Email",
			hi: "ईमेल",
			en: "Email"
		},
		placeholder: {
			hinglish: "aap@example.com",
			hi: "aap@example.com",
			en: "you@example.com"
		}
	},
	phone: {
		label: {
			hinglish: "Contact Number",
			hi: "संपर्क नंबर",
			en: "Contact Number"
		},
		placeholder: {
			hinglish: "10 digit mobile number",
			hi: "10 अंकों का मोबाइल नंबर",
			en: "10 digit mobile number"
		}
	},
	password: {
		label: {
			hinglish: "Password",
			hi: "पासवर्ड",
			en: "Password"
		},
		placeholder: {
			hinglish: "Kam se kam 8 akshar",
			hi: "कम से कम 8 अक्षर",
			en: "At least 8 characters"
		},
		hint: {
			hinglish: "Account activate hone ke baad aap isi password se login karenge.",
			hi: "अकाउंट सक्रिय होने के बाद आप इसी पासवर्ड से लॉगिन करेंगे।",
			en: "You will use this password to log in once your account is activated."
		}
	},
	message: {
		label: {
			hinglish: "Message",
			hi: "संदेश",
			en: "Message"
		},
		placeholder: {
			hinglish: "Apne baare mein kuch likhein (jaise shehar, experience)",
			hi: "अपने बारे में कुछ लिखें (जैसे शहर, अनुभव)",
			en: "Tell us a little about yourself (city, experience)"
		}
	},
	button: {
		hinglish: "Request Bhejein",
		hi: "अनुरोध भेजें",
		en: "Submit Request"
	},
	submitting: {
		hinglish: "Bhej rahe hain...",
		hi: "भेजा जा रहा है...",
		en: "Submitting..."
	},
	privacy: {
		hinglish: "Aapki details sirf franchise request ke liye use ki jayengi.",
		hi: "आपकी जानकारी केवल फ्रेंचाइज़ी अनुरोध के लिए उपयोग की जाएगी।",
		en: "Your details will only be used for your franchise request."
	},
	errors: {
		name: {
			hinglish: "Apna poora naam likhein.",
			hi: "अपना पूरा नाम लिखें।",
			en: "Please enter your full name."
		},
		email: {
			hinglish: "Sahi email address likhein.",
			hi: "सही ईमेल पता लिखें।",
			en: "Please enter a valid email address."
		},
		phone: {
			hinglish: "Sahi 10 digit mobile number likhein.",
			hi: "सही 10 अंकों का मोबाइल नंबर लिखें।",
			en: "Please enter a valid 10-digit mobile number."
		},
		password: {
			hinglish: "Password kam se kam 8 akshar ka rakhein.",
			hi: "पासवर्ड कम से कम 8 अक्षर का रखें।",
			en: "Password must be at least 8 characters."
		},
		message: {
			hinglish: "Apna message likhein (kam se kam 5 akshar).",
			hi: "अपना संदेश लिखें (कम से कम 5 अक्षर)।",
			en: "Please write a short message (at least 5 characters)."
		},
		generic: {
			hinglish: "Request nahi bhej paaye. Kripya dobara try karein.",
			hi: "अनुरोध नहीं भेजा जा सका। कृपया फिर से प्रयास करें।",
			en: "Could not submit your request. Please try again."
		}
	},
	success: {
		title: {
			hinglish: "Request mil gayi!",
			hi: "अनुरोध प्राप्त हुआ!",
			en: "Request received!"
		},
		text: {
			hinglish: "Dhanyavaad! Wahano team aapka account review karke activate karegi aur aapse contact karegi.",
			hi: "धन्यवाद! वाहनो टीम आपका अकाउंट जांचकर सक्रिय करेगी और आपसे संपर्क करेगी।",
			en: "Thank you! The Wahano team will review and activate your account, and contact you."
		},
		again: {
			hinglish: "Ek aur request bhejein",
			hi: "एक और अनुरोध भेजें",
			en: "Send another request"
		}
	}
};
var inputWrapperClass = "flex items-center gap-3 rounded-xl border bg-copy-50 px-4 transition-all duration-300 focus-within:bg-paper focus-within:ring-4";
var inputClass = "h-12 w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-copy-400";
var wrapperTone = (hasError) => hasError ? "border-danger-400 focus-within:border-danger-500 focus-within:ring-danger-100" : "border-copy-200 focus-within:border-brand-500 focus-within:ring-brand-100";
function AgentRequestForm() {
	const { getText } = useSafarSurakshaText();
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [message, setMessage] = (0, import_react.useState)("");
	const [website, setWebsite] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)({});
	const [submitError, setSubmitError] = (0, import_react.useState)("");
	const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
	const [isSubmitted, setIsSubmitted] = (0, import_react.useState)(false);
	const clearError = (field) => setErrors((current) => current[field] ? {
		...current,
		[field]: void 0
	} : current);
	const handlePhoneChange = (value) => {
		setPhone(value.replace(/\D/g, "").slice(0, 10));
		clearError("phone");
	};
	const validate = () => {
		const found = {};
		const trimmedName = name.trim();
		if (trimmedName.length < LIMITS.nameMin || trimmedName.length > LIMITS.nameMax) found.name = COPY.errors.name;
		const trimmedEmail = email.trim();
		if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > LIMITS.emailMax) found.email = COPY.errors.email;
		if (!PHONE_PATTERN.test(phone)) found.phone = COPY.errors.phone;
		if (password.length < LIMITS.passwordMin || password.length > LIMITS.passwordMax) found.password = COPY.errors.password;
		const trimmedMessage = message.trim();
		if (trimmedMessage.length < LIMITS.messageMin || trimmedMessage.length > LIMITS.messageMax) found.message = COPY.errors.message;
		return found;
	};
	const handleSubmit = async (event) => {
		event.preventDefault();
		if (isSubmitting) return;
		const found = validate();
		setErrors(found);
		setSubmitError("");
		if (Object.keys(found).length > 0) {
			const firstInvalid = [
				"name",
				"email",
				"phone",
				"password",
				"message"
			].find((f) => found[f]);
			if (firstInvalid) document.getElementById(`agent-${firstInvalid}`)?.focus();
			return;
		}
		setIsSubmitting(true);
		try {
			await registerAgent({
				name: name.trim(),
				email: email.trim(),
				phone,
				password,
				message: message.trim(),
				website
			});
			setIsSubmitted(true);
			setName("");
			setEmail("");
			setPhone("");
			setPassword("");
			setMessage("");
		} catch (error) {
			setSubmitError(error instanceof ApiError && error.status === 409 ? error.message : getText(COPY.errors.generic));
		} finally {
			setIsSubmitting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "agent-request-form",
		"aria-labelledby": "agent-request-title",
		className: "mt-6 scroll-mt-20 rounded-[24px] border border-copy-200 bg-paper p-4 shadow-lg shadow-copy-200/40 sm:p-7",
		children: isSubmitted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col items-center py-6 text-center sm:py-8",
			role: "status",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-7 w-7" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-black tracking-[-0.02em] text-ink",
					children: getText(COPY.success.title)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-sm text-sm leading-6 text-copy-600",
					children: getText(COPY.success.text)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setIsSubmitted(false),
					className: "mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-brand-200 px-5 text-sm font-black text-brand-700 transition hover:bg-brand-50 focus:outline-none focus:ring-4 focus:ring-brand-100 sm:w-auto",
					children: getText(COPY.success.again)
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: handleSubmit,
			noValidate: true,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "agent-request-title",
					className: "text-xl font-black leading-tight tracking-[-0.02em] text-ink sm:text-2xl",
					children: getText(COPY.title)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1.5 text-sm leading-6 text-copy-600",
					children: getText(COPY.subtitle)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 space-y-4 sm:mt-6 sm:space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							id: "agent-name",
							label: getText(COPY.name.label),
							error: errors.name ? getText(errors.name) : "",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `${inputWrapperClass} ${wrapperTone(Boolean(errors.name))}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-4 w-4 shrink-0 text-copy-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "agent-name",
									type: "text",
									value: name,
									onChange: (event) => {
										setName(event.target.value);
										clearError("name");
									},
									maxLength: LIMITS.nameMax,
									autoComplete: "name",
									enterKeyHint: "next",
									placeholder: getText(COPY.name.placeholder),
									"aria-invalid": Boolean(errors.name),
									"aria-describedby": errors.name ? "agent-name-error" : void 0,
									disabled: isSubmitting,
									className: inputClass
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-2 sm:gap-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								id: "agent-email",
								label: getText(COPY.email.label),
								error: errors.email ? getText(errors.email) : "",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `${inputWrapperClass} ${wrapperTone(Boolean(errors.email))}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 shrink-0 text-copy-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "agent-email",
										type: "email",
										inputMode: "email",
										value: email,
										onChange: (event) => {
											setEmail(event.target.value);
											clearError("email");
										},
										maxLength: LIMITS.emailMax,
										autoComplete: "email",
										autoCapitalize: "none",
										enterKeyHint: "next",
										placeholder: getText(COPY.email.placeholder),
										"aria-invalid": Boolean(errors.email),
										"aria-describedby": errors.email ? "agent-email-error" : void 0,
										disabled: isSubmitting,
										className: inputClass
									})]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								id: "agent-phone",
								label: getText(COPY.phone.label),
								error: errors.phone ? getText(errors.phone) : "",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `${inputWrapperClass} ${wrapperTone(Boolean(errors.phone))}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "h-4 w-4 shrink-0 text-copy-400" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "border-r border-copy-200 pr-3 text-sm font-bold text-copy-600",
											children: "+91"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "agent-phone",
											type: "tel",
											inputMode: "numeric",
											value: phone,
											onChange: (event) => handlePhoneChange(event.target.value),
											maxLength: 10,
											autoComplete: "tel-national",
											enterKeyHint: "next",
											placeholder: getText(COPY.phone.placeholder),
											"aria-invalid": Boolean(errors.phone),
											"aria-describedby": errors.phone ? "agent-phone-error" : void 0,
											disabled: isSubmitting,
											className: inputClass
										})
									]
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
							id: "agent-password",
							label: getText(COPY.password.label),
							error: errors.password ? getText(errors.password) : "",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `${inputWrapperClass} ${wrapperTone(Boolean(errors.password))}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-4 w-4 shrink-0 text-copy-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "agent-password",
									type: "password",
									value: password,
									onChange: (event) => {
										setPassword(event.target.value);
										clearError("password");
									},
									maxLength: LIMITS.passwordMax,
									autoComplete: "new-password",
									enterKeyHint: "next",
									placeholder: getText(COPY.password.placeholder),
									"aria-invalid": Boolean(errors.password),
									"aria-describedby": errors.password ? "agent-password-error" : void 0,
									disabled: isSubmitting,
									className: inputClass
								})]
							}), !errors.password && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 text-xs text-copy-500",
								children: getText(COPY.password.hint)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
							id: "agent-message",
							label: getText(COPY.message.label),
							error: errors.message ? getText(errors.message) : "",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `${inputWrapperClass} ${wrapperTone(Boolean(errors.message))} items-start py-3`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareText, { className: "mt-0.5 h-4 w-4 shrink-0 text-copy-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									id: "agent-message",
									value: message,
									onChange: (event) => {
										setMessage(event.target.value);
										clearError("message");
									},
									rows: 4,
									maxLength: LIMITS.messageMax,
									placeholder: getText(COPY.message.placeholder),
									"aria-invalid": Boolean(errors.message),
									"aria-describedby": errors.message ? "agent-message-error" : void 0,
									disabled: isSubmitting,
									className: "min-h-24 w-full min-w-0 resize-none bg-transparent text-base leading-6 text-ink outline-none placeholder:text-copy-400"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-right text-[11px] font-semibold text-copy-400",
								children: [
									message.length,
									"/",
									LIMITS.messageMax
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-hidden": "true",
							className: "absolute -left-[9999px] h-0 w-0 overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Website", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								name: "website",
								tabIndex: -1,
								autoComplete: "off",
								value: website,
								onChange: (event) => setWebsite(event.target.value)
							})] })
						})
					]
				}),
				submitError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "mt-4 flex items-start gap-2 rounded-xl border border-danger-200 bg-danger-50 px-3.5 py-3 text-sm font-semibold leading-5 text-danger-700",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: submitError })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "submit",
					disabled: isSubmitting,
					className: "mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-base font-black text-paper shadow-lg shadow-brand-600/20 transition-all duration-300 hover:bg-brand-hover focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-70 sm:mt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), isSubmitting ? getText(COPY.submitting) : getText(COPY.button)]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-center text-xs leading-5 text-copy-500",
					children: getText(COPY.privacy)
				})
			]
		})
	});
}
function Field({ id, label, error, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: id,
				className: "mb-2 block text-sm font-bold text-copy-700",
				children: label
			}),
			children,
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: `${id}-error`,
				role: "alert",
				className: "mt-1.5 text-xs font-semibold text-danger-600",
				children: error
			})
		]
	});
}
function BecomeAgentRoute() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaLanguageProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BecomeAgentPage, {}) });
}
function BecomeAgentPage() {
	const { getText } = useSafarSurakshaText();
	const steps = [
		{
			icon: UserRoundPlus,
			title: getText({
				hinglish: "Franchise Registration",
				hi: "फ्रेंचाइज़ी रजिस्ट्रेशन",
				en: "Franchise Registration"
			}),
			description: getText({
				hinglish: "Apni details share karke franchise process start karein.",
				hi: "अपनी जानकारी साझा करके फ्रेंचाइज़ी प्रक्रिया शुरू करें।",
				en: "Share your details to start the franchise process."
			})
		},
		{
			icon: ShieldCheck,
			title: getText({
				hinglish: "Driver Protection",
				hi: "ड्राइवर सुरक्षा",
				en: "Driver Protection"
			}),
			description: getText({
				hinglish: "Drivers ko available protection plans samjhaayein.",
				hi: "ड्राइवरों को उपलब्ध सुरक्षा प्लान समझाएँ।",
				en: "Help drivers understand available protection plans."
			})
		},
		{
			icon: Headset,
			title: getText({
				hinglish: "Wahano Support",
				hi: "वाहनो सहायता",
				en: "Wahano Support"
			}),
			description: getText({
				hinglish: "Questions ke liye Wahano team se connect karein.",
				hi: "सवालों के लिए वाहनो टीम से संपर्क करें।",
				en: "Connect with the Wahano team for questions."
			})
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-section text-ink",
		style: { colorScheme: "light" },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "mx-auto max-w-6xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-7 sm:px-6 sm:pt-12 lg:px-8 lg:pb-20",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-2 text-sm font-black uppercase tracking-[0.08em] text-brand-700",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, { className: "h-4 w-4" }), getText({
								hinglish: "Wahano Franchise",
								hi: "वाहनो फ्रेंचाइज़ी",
								en: "Wahano Franchise"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-4 text-[2rem] font-black leading-[1.08] tracking-[-0.04em] sm:text-4xl",
							children: getText({
								hinglish: "Wahano Franchise Banein",
								hi: "वाहनो फ्रेंचाइज़ी बनें",
								en: "Become a Wahano Franchise"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentRequestForm, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm leading-6 text-copy-600 sm:text-base sm:leading-7",
							children: getText({
								hinglish: "Driver protection plans ke saath kaam karne ke liye Wahano team se connect karein.",
								hi: "ड्राइवर सुरक्षा प्लान के साथ काम करने के लिए वाहनो टीम से संपर्क करें।",
								en: "Connect with the Wahano team to work with driver protection plans."
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4",
							children: steps.map((step) => {
								const Icon = step.icon;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									className: "flex items-start gap-3 rounded-2xl border border-copy-200 bg-paper p-4 shadow-sm sm:flex-col sm:p-5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-base font-black text-ink",
										children: step.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm leading-5 text-copy-600",
										children: step.description
									})] })]
								}, step.title);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 rounded-[24px] bg-brand-700 p-5 text-paper shadow-lg shadow-brand-900/10 sm:p-7",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-lg font-black leading-6",
									children: getText({
										hinglish: "Franchise banna chahte hain?",
										hi: "फ्रेंचाइज़ी बनना चाहते हैं?",
										en: "Interested in becoming a franchise?"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-6 text-brand-50",
									children: getText({
										hinglish: "Apna naam aur mobile number share karein. Wahano team aapse baat karegi.",
										hi: "अपना नाम और मोबाइल नंबर साझा करें। वाहनो टीम आपसे बात करेगी।",
										en: "Share your name and mobile number. The Wahano team will contact you."
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: "/#callback-request",
									className: "mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-paper px-5 text-sm font-black text-brand-700 transition hover:bg-brand-50 sm:w-auto",
									children: [getText({
										hinglish: "Callback Request Karein",
										hi: "कॉल बैक का अनुरोध करें",
										en: "Request a Callback"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaBottomNav, {})
		]
	});
}
//#endregion
export { BecomeAgentRoute as component };
