import { r as __toESM } from "./_runtime.mjs";
import { n as ApiError, r as apiRequest } from "./_ssr/api-oHqTKGFe.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "./_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useSafarSurakshaText, t as SafarSurakshaLanguageProvider } from "./_ssr/SafarSurakshaLanguageProvider-mCBvsV-w.mjs";
import { A as PhoneCall, B as Mail, Bt as ArrowRight, Et as Check, Nt as Building2, Pt as Briefcase, S as ShieldCheck, St as CircleAlert, Vt as ArrowLeft, j as Pencil, l as User, t as X, v as Tag, xt as CircleCheck } from "./_libs/lucide-react.mjs";
import { t as SafarSurakshaHeader } from "./_ssr/SafarSurakshaHeader-w-OZUsyo.mjs";
import { n as useQuery } from "./_libs/tanstack__react-query.mjs";
import { i as ServiceCopy, r as SafarSurakshaFooter } from "./_ssr/ServiceContent-C1aj39Fd.mjs";
import { t as SafarSurakshaBottomNav } from "./_ssr/SafarSurakshaBottomNav-DcIkNgQk.mjs";
import { o as getSafarSurakshaPlans } from "./_ssr/safarSurakshaPlanService-CW-K8FK0.mjs";
import { n as tokens } from "./_ssr/ssr.mjs";
import { n as useAuth } from "./_ssr/AuthContext-z4wOfcob.mjs";
import { t as Route } from "./_slug_.apply-CRsOAZ7y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_slug_.apply-BjvBqstI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var validateCoupon = async (code, planId, phone) => {
	return { coupon: (await apiRequest("/api/safar-suraksha/applications/validate-coupon", {
		method: "POST",
		body: {
			code,
			planId,
			phone
		}
	})).coupon };
};
var createPaymentOrder = async (input) => {
	const data = await apiRequest("/api/safar-suraksha/applications/payment-order", {
		method: "POST",
		body: input
	});
	return {
		reportToken: data.reportToken,
		checkout: data.checkout,
		paymentRequired: data.paymentRequired,
		...data.payment ? { payment: data.payment } : {}
	};
};
var verifyPayment = async (input) => {
	return (await apiRequest("/api/safar-suraksha/applications/verify-payment", {
		method: "POST",
		body: input
	})).application;
};
var createSafarSurakshaApplication = async (input) => {
	return (await apiRequest("/api/safar-suraksha/applications", {
		method: "POST",
		body: input
	})).application;
};
var previewWallet = (body) => apiRequest("/api/safar-suraksha/applications/wallet-quote", {
	method: "POST",
	body
});
var cancelWallet = (checkout) => apiRequest("/api/safar-suraksha/applications/cancel-wallet", {
	method: "POST",
	body: { checkout }
});
var COPY = {
	back: {
		hinglish: "Saare Plans Dekhein",
		hi: "सभी प्लान देखें",
		en: "Back to all plans"
	},
	title: {
		hinglish: "Abhi Kharide",
		hi: "अभी खरीदें",
		en: "Purchase"
	},
	subtitle: {
		hinglish: "3 simple steps mein apna protection plan complete karein.",
		hi: "3 आसान चरणों में अपना सुरक्षा प्लान पूरा करें।",
		en: "Complete your protection plan in 3 simple steps."
	},
	steps: {
		driver: {
			hinglish: "Aapki Details",
			hi: "आपकी जानकारी",
			en: "Your Details"
		},
		review: {
			hinglish: "Review",
			hi: "समीक्षा",
			en: "Review"
		},
		checkout: {
			hinglish: "Checkout",
			hi: "चेकआउट",
			en: "Checkout"
		}
	},
	driverStep: {
		title: {
			hinglish: "Apni Details Bharein",
			hi: "अपनी जानकारी भरें",
			en: "Enter Your Details"
		},
		text: {
			hinglish: "Naam, contact number, email aur business ki details bharein.",
			hi: "नाम, संपर्क नंबर, ईमेल और बिज़नेस की जानकारी भरें।",
			en: "Enter your name, contact number, email and business details."
		},
		next: {
			hinglish: "Aage Badhein",
			hi: "आगे बढ़ें",
			en: "Continue"
		}
	},
	fields: {
		name: { label: {
			hinglish: "Aapka Naam",
			hi: "आपका नाम",
			en: "Full Name"
		} },
		firstName: {
			label: {
				hinglish: "Pehla Naam",
				hi: "पहला नाम",
				en: "First Name"
			},
			placeholder: {
				hinglish: "jaise Rahul",
				hi: "जैसे राहुल",
				en: "e.g. Rahul"
			}
		},
		lastName: {
			label: {
				hinglish: "Surname",
				hi: "उपनाम",
				en: "Last Name"
			},
			placeholder: {
				hinglish: "jaise Sharma",
				hi: "जैसे शर्मा",
				en: "e.g. Sharma"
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
		businessName: {
			label: {
				hinglish: "Business Ka Naam",
				hi: "बिज़नेस का नाम",
				en: "Business Name"
			},
			placeholder: {
				hinglish: "jaise Rahul Transports",
				hi: "जैसे राहुल ट्रांसपोर्ट्स",
				en: "e.g. Rahul Transports"
			}
		},
		businessType: {
			label: {
				hinglish: "Business Type",
				hi: "बिज़नेस का प्रकार",
				en: "Business Type"
			},
			options: { individual: {
				hinglish: "Individual",
				hi: "व्यक्तिगत",
				en: "Individual"
			} }
		}
	},
	errors: {
		firstName: {
			hinglish: "Apna pehla naam likhein.",
			hi: "अपना पहला नाम लिखें।",
			en: "Please enter your first name."
		},
		lastName: {
			hinglish: "Apna surname likhein.",
			hi: "अपना उपनाम लिखें।",
			en: "Please enter your last name."
		},
		phone: {
			hinglish: "Sahi 10 digit mobile number likhein.",
			hi: "सही 10 अंकों का मोबाइल नंबर लिखें।",
			en: "Please enter a valid 10-digit mobile number."
		},
		email: {
			hinglish: "Sahi email address likhein.",
			hi: "सही ईमेल पता लिखें।",
			en: "Please enter a valid email address."
		},
		businessName: {
			hinglish: "Apne business ka naam likhein.",
			hi: "अपने बिज़नेस का नाम लिखें।",
			en: "Please enter your business name."
		},
		businessType: {
			hinglish: "Sahi business type chunein.",
			hi: "सही बिज़नेस प्रकार चुनें।",
			en: "Please choose a valid business type."
		},
		plan: {
			hinglish: "Kripya ek Wahano Safar Suraksha plan chunein.",
			hi: "कृपया एक वाहनो सफर सुरक्षा प्लान चुनें।",
			en: "Please select a Wahano Safar Suraksha plan."
		},
		couponEmpty: {
			hinglish: "Pehle coupon code likhein.",
			hi: "पहले कूपन कोड लिखें।",
			en: "Please enter a coupon code."
		},
		couponGeneric: {
			hinglish: "Coupon apply nahi ho paaya. Kripya dobara try karein.",
			hi: "कूपन लागू नहीं हो सका। कृपया फिर से प्रयास करें।",
			en: "Could not apply the coupon. Please try again."
		},
		paymentScript: {
			hinglish: "Payment page load nahi ho paaya. Internet check karke dobara try karein.",
			hi: "पेमेंट पेज लोड नहीं हो सका। इंटरनेट जांचकर फिर से प्रयास करें।",
			en: "Could not load the payment page. Please check your internet and try again."
		},
		paymentCancelled: {
			hinglish: "Payment poora nahi hua. Aapse koi paisa nahi kata. Dobara try kar sakte hain.",
			hi: "पेमेंट पूरा नहीं हुआ। आपसे कोई पैसा नहीं कटा। आप फिर से प्रयास कर सकते हैं।",
			en: "Payment was not completed. You have not been charged. You can try again."
		},
		paymentFailed: {
			hinglish: "Payment fail ho gaya.",
			hi: "पेमेंट विफल हो गया।",
			en: "Payment failed."
		},
		paymentUnconfirmed: {
			hinglish: "Payment ho gaya hai lekin order confirm nahi ho paaya. Kripya Wahano team se is Payment ID ke saath sampark karein",
			hi: "पेमेंट हो गया है लेकिन ऑर्डर कन्फर्म नहीं हो सका। कृपया इस पेमेंट आईडी के साथ वाहनो टीम से संपर्क करें",
			en: "Your payment went through but the order could not be confirmed. Please contact the Wahano team with this Payment ID"
		},
		orderGeneric: {
			hinglish: "Order place nahi ho paaya. Kripya dobara try karein.",
			hi: "ऑर्डर नहीं हो सका। कृपया फिर से प्रयास करें।",
			en: "Could not place your order. Please try again."
		}
	},
	reviewStep: {
		title: {
			hinglish: "Apni Details Check Karein",
			hi: "अपनी जानकारी जांचें",
			en: "Review Your Details"
		},
		text: {
			hinglish: "Sab kuch sahi hai? Galti ho to Edit dabakar badal sakte hain.",
			hi: "सब कुछ सही है? गलती हो तो Edit दबाकर बदल सकते हैं।",
			en: "Is everything correct? Use Edit if you need to change something."
		},
		driverTitle: {
			hinglish: "Driver Details",
			hi: "ड्राइवर विवरण",
			en: "Driver Details"
		},
		edit: {
			hinglish: "Edit",
			hi: "बदलें",
			en: "Edit"
		},
		planTitle: {
			hinglish: "Selected Wahano Safar Suraksha Plan",
			hi: "चुना हुआ वाहनो सफर सुरक्षा प्लान",
			en: "Selected Wahano Safar Suraksha Plan"
		},
		planLabel: {
			hinglish: "Wahano Safar Suraksha Plan",
			hi: "वाहनो सफर सुरक्षा प्लान",
			en: "Wahano Safar Suraksha Plan"
		},
		planPlaceholder: {
			hinglish: "Plan chunein",
			hi: "प्लान चुनें",
			en: "Select a plan"
		},
		plansLoading: {
			hinglish: "Plans load ho rahe hain...",
			hi: "प्लान लोड हो रहे हैं...",
			en: "Loading plans..."
		},
		plansError: {
			hinglish: "Plans load nahi ho paaye. Kripya dobara try karein.",
			hi: "प्लान लोड नहीं हो पाए। कृपया दोबारा प्रयास करें।",
			en: "We couldn't load the plans. Please try again."
		},
		plansEmpty: {
			hinglish: "Abhi koi plan available nahi hai.",
			hi: "अभी कोई प्लान उपलब्ध नहीं है।",
			en: "No plans are available right now."
		},
		back: {
			hinglish: "Peeche",
			hi: "पीछे",
			en: "Back"
		},
		next: {
			hinglish: "Checkout Par Jayein",
			hi: "चेकआउट पर जाएं",
			en: "Go to Checkout"
		}
	},
	checkoutStep: {
		title: {
			hinglish: "Checkout",
			hi: "चेकआउट",
			en: "Checkout"
		},
		text: {
			hinglish: "Order check karein, agent ka coupon code (agar ho) lagayein aur order place karein.",
			hi: "ऑर्डर जांचें, एजेंट का कूपन कोड (यदि हो) लगाएं और ऑर्डर करें।",
			en: "Check your order, add your agent's coupon code (if you have one) and place the order."
		},
		driverTitle: {
			hinglish: "Driver Details",
			hi: "ड्राइवर विवरण",
			en: "Driver Details"
		},
		planTitle: {
			hinglish: "Selected Plan",
			hi: "चुना हुआ प्लान",
			en: "Selected Plan"
		},
		couponTitle: {
			hinglish: "Coupon",
			hi: "कूपन",
			en: "Coupon"
		},
		couponPlaceholder: {
			hinglish: "Coupon code likhein",
			hi: "कूपन कोड लिखें",
			en: "Enter coupon code"
		},
		applyCoupon: {
			hinglish: "Coupon Apply Karein",
			hi: "कूपन लागू करें",
			en: "Apply Coupon"
		},
		applying: {
			hinglish: "Apply ho raha hai...",
			hi: "लागू हो रहा है...",
			en: "Applying..."
		},
		applied: {
			hinglish: "Applied",
			hi: "लागू हुआ",
			en: "Applied"
		},
		couponApplied: {
			hinglish: "Coupon lag gaya",
			hi: "कूपन लग गया",
			en: "Coupon applied"
		},
		couponAppliedNote: {
			hinglish: "Coupon ki raashi aapke total se kam kar di gayi hai.",
			hi: "कूपन की राशि आपके कुल से घटा दी गई है।",
			en: "The coupon amount has been deducted from your total."
		},
		subtotal: {
			hinglish: "Plan Price",
			hi: "प्लान की कीमत",
			en: "Plan Price"
		},
		discount: {
			hinglish: "Coupon Discount",
			hi: "कूपन छूट",
			en: "Coupon Discount"
		},
		removeCoupon: {
			hinglish: "Hatayein",
			hi: "हटाएं",
			en: "Remove"
		},
		priceTitle: {
			hinglish: "Price Details",
			hi: "कीमत का विवरण",
			en: "Price Details"
		},
		total: {
			hinglish: "Total Payable",
			hi: "कुल देय राशि",
			en: "Total Payable"
		},
		placeOrder: {
			hinglish: "Order Place Karein",
			hi: "ऑर्डर करें",
			en: "Place Order"
		},
		payNow: {
			hinglish: "Abhi Pay Karein",
			hi: "अभी भुगतान करें",
			en: "Pay Now"
		},
		placing: {
			hinglish: "Process ho raha hai...",
			hi: "प्रोसेस हो रहा है...",
			en: "Processing..."
		},
		note: {
			hinglish: "Payment Razorpay ke surakshit page par hoga (UPI, card, netbanking, wallet).",
			hi: "भुगतान Razorpay के सुरक्षित पेज पर होगा (UPI, कार्ड, नेटबैंकिंग, वॉलेट)।",
			en: "Payment is made on Razorpay's secure page (UPI, card, netbanking, wallet)."
		}
	},
	success: {
		title: {
			hinglish: "Order mil gaya!",
			hi: "ऑर्डर प्राप्त हुआ!",
			en: "Order received!"
		},
		text: {
			hinglish: "Dhanyavaad! Aapka payment aur details mil gayi hain. Wahano team verification ke liye aapse jald contact karegi.",
			hi: "धन्यवाद! आपका भुगतान और जानकारी प्राप्त हो गई है। वाहनो टीम सत्यापन के लिए जल्द ही आपसे संपर्क करेगी।",
			en: "Thank you! Your payment and details have been received. The Wahano team will contact you soon for verification."
		},
		number: {
			hinglish: "Application Number",
			hi: "आवेदन संख्या",
			en: "Application Number"
		},
		plan: {
			hinglish: "Plan",
			hi: "प्लान",
			en: "Plan"
		},
		total: {
			hinglish: "Total Paid",
			hi: "कुल भुगतान",
			en: "Total Paid"
		},
		paymentId: {
			hinglish: "Payment ID",
			hi: "पेमेंट आईडी",
			en: "Payment ID"
		},
		done: {
			hinglish: "Plans Par Wapas Jayein",
			hi: "प्लान पर वापस जाएं",
			en: "Back to plans"
		}
	}
};
var CHECKOUT_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";
var PaymentCancelledError = class extends Error {};
var PaymentFailedError = class extends Error {
	paymentId;
	constructor(message, paymentId) {
		super(message);
		this.paymentId = paymentId;
	}
};
var loadRazorpay = () => new Promise((resolve) => {
	if (window.Razorpay) {
		resolve(true);
		return;
	}
	const existing = document.querySelector(`script[src="${CHECKOUT_SCRIPT_URL}"]`);
	const script = existing ?? document.createElement("script");
	script.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
	script.addEventListener("error", () => resolve(false));
	if (!existing) {
		script.src = CHECKOUT_SCRIPT_URL;
		script.async = true;
		document.body.appendChild(script);
	}
});
var openRazorpayCheckout = (input) => new Promise((resolve, reject) => {
	const Razorpay = window.Razorpay;
	if (!Razorpay) {
		reject(new PaymentFailedError("Razorpay is not loaded."));
		return;
	}
	const checkout = new Razorpay({
		key: input.keyId,
		order_id: input.orderId,
		amount: input.amount,
		currency: input.currency,
		name: "Wahano",
		description: input.description,
		prefill: {
			name: input.prefill.name,
			email: input.prefill.email,
			contact: `+91${input.prefill.phone}`
		},
		theme: { color: tokens.brand },
		handler: (response) => resolve({
			razorpayOrderId: response.razorpay_order_id,
			razorpayPaymentId: response.razorpay_payment_id,
			razorpaySignature: response.razorpay_signature
		}),
		retry: { enabled: false },
		modal: { ondismiss: () => reject(new PaymentCancelledError("Payment cancelled.")) }
	});
	checkout.on("payment.failed", (response) => reject(new PaymentFailedError(response.error?.description ?? "Payment failed.", response.error?.metadata?.payment_id)));
	checkout.open();
});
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
function DetailRow({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs font-bold uppercase tracking-wide text-copy-500",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "break-words text-sm font-bold text-copy-900 sm:text-right",
			children: value
		})]
	});
}
var inputWrapperClass = "flex items-center gap-3 rounded-xl border bg-copy-50 px-4 transition-all duration-300 focus-within:bg-paper focus-within:ring-4";
var inputClass = "h-12 w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-copy-400 disabled:opacity-60";
var wrapperTone = (hasError) => hasError ? "border-danger-400 focus-within:border-danger-500 focus-within:ring-danger-100" : "border-copy-200 focus-within:border-brand-500 focus-within:ring-brand-100";
var primaryButtonClass = "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-base font-black text-paper shadow-lg shadow-brand-600/20 transition-all duration-300 hover:bg-brand-hover focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto";
var secondaryButtonClass = "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-copy-200 bg-paper px-5 text-base font-black text-copy-700 transition hover:bg-copy-50 focus:outline-none focus:ring-4 focus:ring-copy-100 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto";
var formatRupees = (amount) => `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
function OrderSuccess({ application }) {
	const { getText } = useSafarSurakshaText();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col items-center py-4 text-center sm:py-8",
		role: "status",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-600",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-7 w-7" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-4 text-xl font-black tracking-[-0.02em] text-ink sm:text-2xl",
				children: getText(COPY.success.title)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-md text-sm leading-6 text-copy-600",
				children: getText(COPY.success.text)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-6 w-full max-w-md divide-y divide-copy-100 rounded-2xl border border-copy-200 px-4 text-left",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
						label: getText(COPY.success.number),
						value: application.applicationNumber
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
						label: getText(COPY.success.plan),
						value: application.planName
					}),
					application.discountAmount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
						label: getText(COPY.checkoutStep.subtotal),
						value: formatRupees(application.subtotalAmount)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
						label: `${getText(COPY.checkoutStep.discount)}${application.couponCode ? ` (${application.couponCode})` : ""}`,
						value: `−${formatRupees(application.discountAmount)}`
					})] }),
					!!application.walletDiscountPaise && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
						label: getText({
							en: "Wallet",
							hi: "वॉलेट",
							hinglish: "Wallet"
						}),
						value: "−" + formatRupees(application.walletDiscountPaise / 100)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
						label: getText(COPY.success.total),
						value: formatRupees(application.totalAmount)
					}),
					application.paymentId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
						label: getText(COPY.success.paymentId),
						value: application.paymentId
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/wahano-safar-suraksha",
				hash: "wahano-safar-suraksha-plans",
				className: "mt-6 inline-flex min-h-12 w-full max-w-md items-center justify-center rounded-xl border border-brand-200 px-5 text-sm font-black text-brand-700 transition hover:bg-brand-50 focus:outline-none focus:ring-4 focus:ring-brand-100",
				children: getText(COPY.success.done)
			})
		]
	});
}
var LIMITS = {
	partNameMax: 50,
	businessNameMin: 2,
	businessNameMax: 100,
	emailMax: 254
};
var BUSINESS_TYPES = ["individual"];
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var PHONE_PATTERN = /^[6-9]\d{9}$/;
var EMPTY_DRIVER = {
	firstName: "",
	lastName: "",
	phone: "",
	email: "",
	businessName: "",
	businessType: BUSINESS_TYPES[0]
};
var FIELD_ORDER = [
	"firstName",
	"lastName",
	"phone",
	"email",
	"businessName",
	"businessType"
];
var fullName = (driver) => `${driver.firstName.trim()} ${driver.lastName.trim()}`.trim();
var validateDriver = (driver) => {
	const errors = {};
	const firstName = driver.firstName.trim();
	if (!firstName || firstName.length > LIMITS.partNameMax) errors.firstName = true;
	const lastName = driver.lastName.trim();
	if (!lastName || lastName.length > LIMITS.partNameMax) errors.lastName = true;
	if (!PHONE_PATTERN.test(driver.phone)) errors.phone = true;
	const email = driver.email.trim();
	if (!EMAIL_PATTERN.test(email) || email.length > LIMITS.emailMax) errors.email = true;
	const businessName = driver.businessName.trim();
	if (businessName.length < LIMITS.businessNameMin || businessName.length > LIMITS.businessNameMax) errors.businessName = true;
	if (!BUSINESS_TYPES.includes(driver.businessType)) errors.businessType = true;
	return errors;
};
var cleanDriver = (driver) => ({
	firstName: driver.firstName.trim(),
	lastName: driver.lastName.trim(),
	phone: driver.phone,
	email: driver.email.trim(),
	businessName: driver.businessName.trim(),
	businessType: driver.businessType
});
function DriverSummary({ driver }) {
	const { getText } = useSafarSurakshaText();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
		className: "divide-y divide-copy-100",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
				label: getText(COPY.fields.name.label),
				value: fullName(driver)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
				label: getText(COPY.fields.phone.label),
				value: `+91 ${driver.phone}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
				label: getText(COPY.fields.email.label),
				value: driver.email
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
				label: getText(COPY.fields.businessName.label),
				value: driver.businessName
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
				label: getText(COPY.fields.businessType.label),
				value: getText(COPY.fields.businessType.options[driver.businessType] ?? COPY.fields.businessType.options.individual)
			})
		]
	});
}
function PlanSummary({ plan }) {
	const { getText } = useSafarSurakshaText();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-3.5 sm:gap-4 sm:p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-100 sm:h-20 sm:w-20",
			children: plan.image.card ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: plan.image.card,
				alt: "",
				className: "h-full w-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-7 w-7 text-brand-600" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "truncate text-base font-black leading-5 text-ink",
					children: getText(plan.name)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 text-xs font-bold text-copy-500",
					children: plan.provider.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1.5 text-sm font-black text-brand-700",
					children: [formatRupees(plan.price.amount), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-semibold text-copy-500",
						children: [" ", plan.validityDays ? " · " + plan.validityDays + " days" : ""]
					})]
				})
			]
		})]
	});
}
function StepReview({ driver, plans, plansState, selectedPlanId, planError, onPlanChange, onEdit, onBack, onNext }) {
	const { getText } = useSafarSurakshaText();
	const selectedPlan = plans.find((plan) => plan._id === selectedPlanId);
	const planFeedback = plansState === "loading" ? getText(COPY.reviewStep.plansLoading) : plansState === "error" ? getText(COPY.reviewStep.plansError) : plans.length === 0 ? getText(COPY.reviewStep.plansEmpty) : planError ? getText(COPY.errors.plan) : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-xl font-black leading-tight tracking-[-0.02em] text-ink sm:text-2xl",
			children: getText(COPY.reviewStep.title)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1.5 text-sm leading-6 text-copy-600",
			children: getText(COPY.reviewStep.text)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-5 rounded-2xl border border-copy-200 p-4 sm:p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-black text-ink",
					children: getText(COPY.reviewStep.driverTitle)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onEdit,
					className: "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-black text-brand-700 transition hover:bg-brand-50 focus:outline-none focus:ring-4 focus:ring-brand-100",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-3.5 w-3.5" }), getText(COPY.reviewStep.edit)]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriverSummary, { driver })
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-4 rounded-2xl border border-copy-200 p-4 sm:p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-black text-ink",
					children: getText(COPY.reviewStep.planTitle)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						id: "gi-plan",
						label: getText(COPY.reviewStep.planLabel),
						error: planFeedback,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `${inputWrapperClass} ${wrapperTone(planError || plansState === "error")}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "gi-plan",
								value: selectedPlanId,
								onChange: (event) => onPlanChange(event.target.value),
								disabled: plansState !== "ready" || plans.length === 0,
								"aria-invalid": planError,
								"aria-describedby": planFeedback ? "gi-plan-error" : void 0,
								className: `${inputClass} cursor-pointer`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: getText(COPY.reviewStep.planPlaceholder)
								}), plans.map((plan) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: plan._id,
									children: [
										getText(plan.name),
										" — ",
										formatRupees(plan.price.amount)
									]
								}, plan._id))]
							})
						})
					})
				}),
				selectedPlan && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanSummary, { plan: selectedPlan })
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onBack,
				className: secondaryButtonClass,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), getText(COPY.reviewStep.back)]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onNext,
				className: primaryButtonClass,
				children: [getText(COPY.reviewStep.next), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
			})]
		})
	] });
}
var GST_LABEL = {
	hinglish: "GST",
	hi: "जीएसटी",
	en: "GST"
};
var roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
function StepCheckout({ driver, plan, coupon, onCouponChange, isPlacing, orderError, onBack, onPlaceOrder }) {
	const { getText } = useSafarSurakshaText();
	const { user, status } = useAuth();
	const useWallet = user?.role === "driver";
	const { data: quote, error: quoteError, isFetching, refetch } = useQuery({
		queryKey: [
			"wallet-quote",
			user?.id,
			plan._id,
			coupon?.coupon.code,
			driver
		],
		queryFn: () => previewWallet({
			driver: cleanDriver(driver),
			planId: plan._id,
			couponCode: coupon?.coupon.code,
			useWallet
		}),
		enabled: status !== "loading" && !isPlacing,
		gcTime: 0,
		retry: false,
		refetchOnWindowFocus: false
	});
	const [code, setCode] = (0, import_react.useState)("");
	const [couponError, setCouponError] = (0, import_react.useState)("");
	const [isApplying, setIsApplying] = (0, import_react.useState)(false);
	const handleApply = async (event) => {
		event.preventDefault();
		if (isApplying || coupon) return;
		const trimmed = code.trim();
		if (!trimmed) {
			setCouponError(getText(COPY.errors.couponEmpty));
			return;
		}
		setCouponError("");
		setIsApplying(true);
		try {
			onCouponChange(await validateCoupon(trimmed, plan._id, driver.phone));
		} catch (error) {
			setCouponError(error instanceof ApiError && error.status === 400 ? error.message : getText(COPY.errors.couponGeneric));
		} finally {
			setIsApplying(false);
		}
	};
	const discountAmount = coupon ? Math.min(coupon.coupon.discountAmount, plan.price.amount) : 0;
	const taxableAmount = Math.max(roundMoney(plan.price.amount - discountAmount), 0);
	const gstPercent = plan.price.gstPercent ?? 0;
	const gstAmount = quote?.gst ?? roundMoney(taxableAmount * gstPercent / 100);
	const totalPayable = quote?.total ?? roundMoney(taxableAmount + gstAmount);
	const handleRemove = () => {
		onCouponChange(null);
		setCode("");
		setCouponError("");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-xl font-black leading-tight tracking-[-0.02em] text-ink sm:text-2xl",
			children: getText(COPY.checkoutStep.title)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1.5 text-sm leading-6 text-copy-600",
			children: getText(COPY.checkoutStep.text)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-5 rounded-2xl border border-copy-200 p-4 sm:p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-base font-black text-ink",
				children: getText(COPY.checkoutStep.driverTitle)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriverSummary, { driver })
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-4 rounded-2xl border border-copy-200 p-4 sm:p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mb-3 text-base font-black text-ink",
				children: getText(COPY.checkoutStep.planTitle)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanSummary, { plan })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-4 rounded-2xl border border-copy-200 p-4 sm:p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-black text-ink",
					children: getText(COPY.checkoutStep.couponTitle)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleApply,
					noValidate: true,
					className: "mt-3 flex flex-col gap-3 sm:flex-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex flex-1 items-center gap-3 rounded-xl border bg-copy-50 px-4 transition-all duration-300 focus-within:bg-paper focus-within:ring-4 ${couponError ? "border-danger-400 focus-within:border-danger-500 focus-within:ring-danger-100" : "border-copy-200 focus-within:border-brand-500 focus-within:ring-brand-100"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { className: "h-4 w-4 shrink-0 text-copy-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: coupon ? coupon.coupon.code : code,
							onChange: (event) => {
								setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 30));
								setCouponError("");
							},
							disabled: Boolean(coupon) || isApplying || isPlacing,
							autoComplete: "off",
							autoCapitalize: "characters",
							enterKeyHint: "go",
							placeholder: getText(COPY.checkoutStep.couponPlaceholder),
							"aria-label": getText(COPY.checkoutStep.couponTitle),
							"aria-invalid": Boolean(couponError),
							"aria-describedby": couponError ? "gi-coupon-error" : void 0,
							className: `${inputClass} uppercase`
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: Boolean(coupon) || isApplying || isPlacing,
						className: "inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-copy-900 px-5 text-sm font-black text-paper transition hover:bg-copy-800 focus:outline-none focus:ring-4 focus:ring-copy-200 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto",
						children: isApplying ? getText(COPY.checkoutStep.applying) : coupon ? getText(COPY.checkoutStep.applied) : getText(COPY.checkoutStep.applyCoupon)
					})]
				}),
				couponError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					id: "gi-coupon-error",
					role: "alert",
					className: "mt-2 text-xs font-semibold text-danger-600",
					children: couponError
				}),
				coupon && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex items-start justify-between gap-3 rounded-xl border border-success-200 bg-success-50 p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-w-0 items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 h-4 w-4 shrink-0 text-success-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-black text-success-800",
								children: [
									getText(COPY.checkoutStep.couponApplied),
									":",
									" ",
									coupon.coupon.code
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-0.5 text-xs leading-5 text-success-700",
								children: [
									getText(COPY.checkoutStep.couponAppliedNote),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-black",
										children: [
											"(−",
											formatRupees(discountAmount),
											")"
										]
									})
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleRemove,
						disabled: isPlacing,
						className: "inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-black text-success-800 transition hover:bg-success-100 focus:outline-none focus:ring-4 focus:ring-success-100 disabled:opacity-60",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" }), getText(COPY.checkoutStep.removeCoupon)]
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-4 rounded-2xl border border-copy-200 p-4 sm:p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-black text-ink",
					children: getText(COPY.checkoutStep.priceTitle)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex items-center justify-between gap-4 text-sm font-bold text-copy-700",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: getText(COPY.checkoutStep.subtotal) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatRupees(plan.price.amount) })]
				}),
				coupon && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex items-center justify-between gap-4 text-sm font-bold text-success-700",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						getText(COPY.checkoutStep.discount),
						" (",
						coupon.coupon.code,
						")"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["−", formatRupees(discountAmount)] })]
				}),
				!!quote?.spent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex justify-between text-sm font-semibold text-success-800",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						getText({
							en: "Wallet coins",
							hi: "वॉलेट कॉइन",
							hinglish: "Wallet coins"
						}),
						" ",
						"(",
						quote.spent,
						")"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["−", formatRupees(quote.discount / 100)] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex items-center justify-between gap-4 text-sm font-bold text-copy-700",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						getText(GST_LABEL),
						" (",
						gstPercent,
						"%)"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["+", formatRupees(gstAmount)] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex items-center justify-between gap-4 border-t border-copy-100 pt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-base font-black text-ink",
						children: getText(COPY.checkoutStep.total)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-2xl font-black tracking-tight text-ink",
						children: formatRupees(totalPayable)
					})]
				}),
				quoteError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "mt-3 text-sm text-danger-800",
					children: [
						quoteError.message,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "underline",
							onClick: () => void refetch(),
							children: "Retry"
						})
					]
				}) : !!quote?.credit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-sm font-medium text-primary",
					children: [
						getText({
							en: "Coins after successful payment",
							hi: "भुगतान के बाद मिलने वाले कॉइन",
							hinglish: "Payment ke baad milne wale coins"
						}),
						" ",
						"· ",
						quote.credit
					]
				})
			]
		}),
		orderError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "alert",
			className: "mt-4 flex items-start gap-2 rounded-xl border border-danger-200 bg-danger-50 px-3.5 py-3 text-sm font-semibold leading-5 text-danger-700",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: orderError })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onBack,
				disabled: isPlacing,
				className: secondaryButtonClass,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), getText(COPY.reviewStep.back)]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: async () => {
					if (quote) {
						await onPlaceOrder(quote.version, useWallet);
						refetch();
					}
				},
				disabled: isPlacing || isApplying || !quote || !!quoteError || isFetching,
				className: primaryButtonClass,
				children: isPlacing ? getText(COPY.checkoutStep.placing) : totalPayable > 0 ? `${getText(COPY.checkoutStep.payNow)} · ${formatRupees(totalPayable)}` : getText(COPY.checkoutStep.placeOrder)
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-center text-xs leading-5 text-copy-500",
			children: getText(COPY.checkoutStep.note)
		})
	] });
}
function StepDriver({ driver, errors, onChange, onNext }) {
	const { getText } = useSafarSurakshaText();
	const handleSubmit = (event) => {
		event.preventDefault();
		onNext();
	};
	const wrapper = (field) => `${inputWrapperClass} ${wrapperTone(Boolean(errors[field]))}`;
	const error = (field) => errors[field] ? getText(COPY.errors[field]) : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSubmit,
		noValidate: true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-black leading-tight tracking-[-0.02em] text-ink sm:text-2xl",
				children: getText(COPY.driverStep.title)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1.5 text-sm leading-6 text-copy-600",
				children: getText(COPY.driverStep.text)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 space-y-4 sm:mt-6 sm:space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2 sm:gap-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							id: "gi-first-name",
							label: getText(COPY.fields.firstName.label),
							error: error("firstName"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: wrapper("firstName"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-4 w-4 shrink-0 text-copy-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "gi-first-name",
									type: "text",
									value: driver.firstName,
									onChange: (event) => onChange("firstName", event.target.value),
									maxLength: LIMITS.partNameMax,
									autoComplete: "given-name",
									enterKeyHint: "next",
									placeholder: getText(COPY.fields.firstName.placeholder),
									"aria-invalid": Boolean(errors.firstName),
									"aria-describedby": errors.firstName ? "gi-first-name-error" : void 0,
									className: inputClass
								})]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							id: "gi-last-name",
							label: getText(COPY.fields.lastName.label),
							error: error("lastName"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: wrapper("lastName"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-4 w-4 shrink-0 text-copy-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "gi-last-name",
									type: "text",
									value: driver.lastName,
									onChange: (event) => onChange("lastName", event.target.value),
									maxLength: LIMITS.partNameMax,
									autoComplete: "family-name",
									enterKeyHint: "next",
									placeholder: getText(COPY.fields.lastName.placeholder),
									"aria-invalid": Boolean(errors.lastName),
									"aria-describedby": errors.lastName ? "gi-last-name-error" : void 0,
									className: inputClass
								})]
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2 sm:gap-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							id: "gi-phone",
							label: getText(COPY.fields.phone.label),
							error: error("phone"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: wrapper("phone"),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "h-4 w-4 shrink-0 text-copy-400" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "border-r border-copy-200 pr-3 text-sm font-bold text-copy-600",
										children: "+91"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "gi-phone",
										type: "tel",
										inputMode: "numeric",
										value: driver.phone,
										onChange: (event) => onChange("phone", event.target.value.replace(/\D/g, "").slice(0, 10)),
										maxLength: 10,
										autoComplete: "tel-national",
										enterKeyHint: "next",
										placeholder: getText(COPY.fields.phone.placeholder),
										"aria-invalid": Boolean(errors.phone),
										"aria-describedby": errors.phone ? "gi-phone-error" : void 0,
										className: inputClass
									})
								]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							id: "gi-email",
							label: getText(COPY.fields.email.label),
							error: error("email"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: wrapper("email"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 shrink-0 text-copy-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "gi-email",
									type: "email",
									inputMode: "email",
									value: driver.email,
									onChange: (event) => onChange("email", event.target.value),
									maxLength: LIMITS.emailMax,
									autoComplete: "email",
									autoCapitalize: "none",
									enterKeyHint: "next",
									placeholder: getText(COPY.fields.email.placeholder),
									"aria-invalid": Boolean(errors.email),
									"aria-describedby": errors.email ? "gi-email-error" : void 0,
									className: inputClass
								})]
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2 sm:gap-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							id: "gi-business-name",
							label: getText(COPY.fields.businessName.label),
							error: error("businessName"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: wrapper("businessName"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-4 w-4 shrink-0 text-copy-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "gi-business-name",
									type: "text",
									value: driver.businessName,
									onChange: (event) => onChange("businessName", event.target.value),
									maxLength: LIMITS.businessNameMax,
									autoComplete: "organization",
									enterKeyHint: "done",
									placeholder: getText(COPY.fields.businessName.placeholder),
									"aria-invalid": Boolean(errors.businessName),
									"aria-describedby": errors.businessName ? "gi-business-name-error" : void 0,
									className: inputClass
								})]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							id: "gi-business-type",
							label: getText(COPY.fields.businessType.label),
							error: error("businessType"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: wrapper("businessType"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "h-4 w-4 shrink-0 text-copy-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									id: "gi-business-type",
									value: driver.businessType,
									onChange: (event) => onChange("businessType", event.target.value),
									"aria-invalid": Boolean(errors.businessType),
									"aria-describedby": errors.businessType ? "gi-business-type-error" : void 0,
									className: `${inputClass} cursor-pointer`,
									children: BUSINESS_TYPES.map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: type,
										children: getText(COPY.fields.businessType.options[type])
									}, type))
								})]
							})
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 flex sm:justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "submit",
					className: primaryButtonClass,
					children: [getText(COPY.driverStep.next), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
				})
			})
		]
	});
}
function StepIndicator({ current, labels }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "flex items-start",
		"aria-label": "Progress",
		children: labels.map((label, index) => {
			const number = index + 1;
			const isDone = number < current;
			const isCurrent = number === current;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				"aria-current": isCurrent ? "step" : void 0,
				className: "relative flex flex-1 flex-col items-center text-center",
				children: [
					index > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: `absolute right-1/2 top-4 h-0.5 w-full ${number <= current ? "bg-brand-500" : "bg-copy-200"}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-black transition-colors ${isDone ? "border-brand-600 bg-brand-600 text-paper" : isCurrent ? "border-brand-600 bg-paper text-brand-700" : "border-copy-200 bg-paper text-copy-400"}`,
						children: isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }) : number
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `mt-2 px-1 text-[11px] font-bold leading-4 sm:text-xs ${isCurrent || isDone ? "text-copy-900" : "text-copy-400"}`,
						children: label
					})
				]
			}, label);
		})
	});
}
var FIELD_IDS = {
	firstName: "gi-first-name",
	lastName: "gi-last-name",
	phone: "gi-phone",
	email: "gi-email",
	businessName: "gi-business-name",
	businessType: "gi-business-type"
};
var scrollToTop = () => window.scrollTo({
	top: 0,
	behavior: "smooth"
});
var POST_PAYMENT_REDIRECT_URL = "https://staging-dashboard.lots247.in/login/wahano";
var OLD_PENDING_STORAGE_KEY = "wahano-pending-details";
function SafarSurakshaCheckout({ slug }) {
	const { getText } = useSafarSurakshaText();
	const [step, setStep] = (0, import_react.useState)(1);
	const [driver, setDriver] = (0, import_react.useState)(EMPTY_DRIVER);
	const [errors, setErrors] = (0, import_react.useState)({});
	const [chosenPlanId, setChosenPlanId] = (0, import_react.useState)(null);
	const [planError, setPlanError] = (0, import_react.useState)(false);
	const [coupon, setCoupon] = (0, import_react.useState)(null);
	const [isPlacing, setIsPlacing] = (0, import_react.useState)(false);
	const [orderError, setOrderError] = (0, import_react.useState)("");
	const [application, setApplication] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		try {
			sessionStorage.removeItem(OLD_PENDING_STORAGE_KEY);
		} catch {}
	}, []);
	const { data: plans = [], isPending, isError } = useQuery({
		queryKey: ["safar-suraksha-plans"],
		queryFn: getSafarSurakshaPlans
	});
	const activePlans = plans.filter((plan) => plan.status === "active");
	const planFromUrl = activePlans.find((plan) => plan.slug === slug);
	const selectedPlanId = chosenPlanId ?? planFromUrl?._id ?? "";
	const selectedPlan = activePlans.find((plan) => plan._id === selectedPlanId);
	const plansState = isPending ? "loading" : isError ? "error" : "ready";
	const goTo = (next) => {
		setStep(next);
		scrollToTop();
	};
	const handleDriverChange = (field, value) => {
		setDriver((current) => ({
			...current,
			[field]: value
		}));
		setErrors((current) => current[field] ? {
			...current,
			[field]: void 0
		} : current);
	};
	const handleDriverNext = () => {
		const found = validateDriver(driver);
		setErrors(found);
		if (Object.keys(found).length > 0) {
			const firstInvalid = FIELD_ORDER.find((field) => found[field]);
			if (firstInvalid) document.getElementById(FIELD_IDS[firstInvalid])?.focus();
			return;
		}
		goTo(2);
	};
	const handlePlanChange = (planId) => {
		setChosenPlanId(planId);
		setPlanError(false);
		setCoupon(null);
	};
	const handleReviewNext = () => {
		if (!selectedPlan) {
			setPlanError(true);
			document.getElementById("gi-plan")?.focus();
			return;
		}
		setOrderError("");
		goTo(3);
	};
	const handlePlaceOrder = async (walletVersion, useWallet) => {
		if (!selectedPlan || isPlacing) return;
		setOrderError("");
		setIsPlacing(true);
		let paidPaymentId = "";
		let report;
		let reserved;
		try {
			const payload = {
				driver: cleanDriver(driver),
				walletVersion,
				useWallet,
				planId: selectedPlan._id,
				...coupon ? { couponCode: coupon.coupon.code } : {}
			};
			const order = await createPaymentOrder(payload);
			reserved = order.checkout;
			let placed;
			if (!order.paymentRequired || !order.payment) placed = await createSafarSurakshaApplication({
				...payload,
				...!order.checkout && crypto.randomUUID ? { freeKey: crypto.randomUUID() } : {},
				checkout: order.checkout
			});
			else {
				const details = order.payment;
				if (order.reportToken) report = {
					reportToken: order.reportToken,
					orderId: details.orderId
				};
				if (!await loadRazorpay()) {
					setOrderError(getText(COPY.errors.paymentScript));
					return;
				}
				const paid = await openRazorpayCheckout({
					keyId: details.keyId,
					orderId: details.orderId,
					amount: details.amount,
					currency: details.currency,
					description: getText(selectedPlan.name),
					prefill: {
						name: fullName(driver),
						email: driver.email,
						phone: driver.phone
					}
				});
				paidPaymentId = paid.razorpayPaymentId;
				placed = await verifyPayment({
					...payload,
					...paid
				});
			}
			reserved = void 0;
			setApplication(placed);
			window.location.assign(POST_PAYMENT_REDIRECT_URL);
			return;
		} catch (error) {
			if (report) apiRequest("/api/safar-suraksha/applications/payment-attempt", {
				method: "POST",
				body: {
					...report,
					dismissed: error instanceof PaymentCancelledError,
					paymentId: error instanceof PaymentFailedError ? error.paymentId : void 0
				}
			}).catch(() => void 0);
			if (error instanceof PaymentCancelledError) setOrderError(getText(COPY.errors.paymentCancelled));
			else if (error instanceof PaymentFailedError) setOrderError(`${getText(COPY.errors.paymentFailed)} ${error.message}`.trim());
			else if (paidPaymentId && !(error instanceof ApiError && error.status === 400)) setOrderError(`${getText(COPY.errors.paymentUnconfirmed)} (${paidPaymentId})`);
			else setOrderError(error instanceof ApiError && (error.status === 400 || error.status === 409 || error.status === 401 || error.status === 502) ? error.message : getText(COPY.errors.orderGeneric));
		} finally {
			if (reserved && !paidPaymentId) await cancelWallet(reserved).catch(() => void 0);
			setIsPlacing(false);
		}
	};
	const stepLabels = [
		getText(COPY.steps.driver),
		getText(COPY.steps.review),
		getText(COPY.steps.checkout)
	];
	if (!isPending && !isError && (!planFromUrl || planFromUrl.purchaseEnabled === false)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl p-10 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: planFromUrl?.comingSoon ? "Coming soon" : "This plan is unavailable for new purchases." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: "/wahano-safar-suraksha",
			className: "underline",
			children: "Back to services"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 pb-10 pt-5 sm:px-6 sm:pt-8 lg:pb-20",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/wahano-safar-suraksha",
				hash: "wahano-safar-suraksha-plans",
				className: "inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-800",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), getText(COPY.back)]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-4 text-[2rem] font-black leading-[1.1] tracking-[-0.04em] text-ink sm:text-4xl",
				children: getText(COPY.title)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm leading-6 text-copy-600 sm:text-base",
				children: getText(COPY.subtitle)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 rounded-[24px] border border-copy-200 bg-paper p-4 shadow-lg shadow-copy-200/40 sm:p-7",
				children: application ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderSuccess, { application }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepIndicator, {
					current: step,
					labels: stepLabels
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-7 border-t border-copy-100 pt-6",
					children: [
						step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepDriver, {
							driver,
							errors,
							onChange: handleDriverChange,
							onNext: handleDriverNext
						}),
						step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepReview, {
							driver,
							plans: activePlans,
							plansState,
							selectedPlanId,
							planError,
							onPlanChange: handlePlanChange,
							onEdit: () => goTo(1),
							onBack: () => goTo(1),
							onNext: handleReviewNext
						}),
						step === 3 && selectedPlan && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepCheckout, {
							driver,
							plan: selectedPlan,
							coupon,
							onCouponChange: setCoupon,
							isPlacing,
							orderError,
							onBack: () => goTo(2),
							onPlaceOrder: handlePlaceOrder
						})
					]
				})] })
			})
		]
	});
}
function SafarSurakshaCheckoutRoute() {
	const { slug } = Route.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaLanguageProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-section text-ink",
		style: { colorScheme: "light" },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaCheckout, { slug }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceCopy, { checkout: true }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaFooter, {})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaBottomNav, {})
		]
	}) });
}
//#endregion
export { SafarSurakshaCheckoutRoute as component };
