// wahano-insurance/src/insurance/get-insured/copy.ts
//
// All texts of the "Get insured" page in Hinglish / Hindi / English.
import type { LocalizedText } from "@/insurance/i18n/useInsuranceText";

export const COPY = {
  back: {
    hinglish: "Saare Plans Dekhein",
    hi: "सभी प्लान देखें",
    en: "Back to all plans",
  },
  title: {
    hinglish: "Abhi Kharide",
    hi: "अभी खरीदें",
    en: "Purchase",
  },
  subtitle: {
    hinglish: "3 simple steps mein apna protection plan complete karein.",
    hi: "3 आसान चरणों में अपना सुरक्षा प्लान पूरा करें।",
    en: "Complete your protection plan in 3 simple steps.",
  },

  steps: {
    driver: {
      hinglish: "Aapki Details",
      hi: "आपकी जानकारी",
      en: "Your Details",
    },
    review: { hinglish: "Review", hi: "समीक्षा", en: "Review" },
    checkout: { hinglish: "Checkout", hi: "चेकआउट", en: "Checkout" },
  },

  // ---- Step 1 ----
  driverStep: {
    title: {
      hinglish: "Apni Details Bharein",
      hi: "अपनी जानकारी भरें",
      en: "Enter Your Details",
    },
    text: {
      hinglish: "Naam, contact number, email aur business ki details bharein.",
      hi: "नाम, संपर्क नंबर, ईमेल और बिज़नेस की जानकारी भरें।",
      en: "Enter your name, contact number, email and business details.",
    },
    next: { hinglish: "Aage Badhein", hi: "आगे बढ़ें", en: "Continue" },
  },

  fields: {
    // "name" is only the label of the full-name row in the review / checkout summaries
    name: {
      label: { hinglish: "Aapka Naam", hi: "आपका नाम", en: "Full Name" },
    },
    firstName: {
      label: { hinglish: "Pehla Naam", hi: "पहला नाम", en: "First Name" },
      placeholder: {
        hinglish: "jaise Rahul",
        hi: "जैसे राहुल",
        en: "e.g. Rahul",
      },
    },
    lastName: {
      label: { hinglish: "Surname", hi: "उपनाम", en: "Last Name" },
      placeholder: {
        hinglish: "jaise Sharma",
        hi: "जैसे शर्मा",
        en: "e.g. Sharma",
      },
    },
    phone: {
      label: {
        hinglish: "Contact Number",
        hi: "संपर्क नंबर",
        en: "Contact Number",
      },
      placeholder: {
        hinglish: "10 digit mobile number",
        hi: "10 अंकों का मोबाइल नंबर",
        en: "10 digit mobile number",
      },
    },
    email: {
      label: { hinglish: "Email", hi: "ईमेल", en: "Email" },
      placeholder: {
        hinglish: "aap@example.com",
        hi: "aap@example.com",
        en: "you@example.com",
      },
    },
    businessName: {
      label: {
        hinglish: "Business Ka Naam",
        hi: "बिज़नेस का नाम",
        en: "Business Name",
      },
      placeholder: {
        hinglish: "jaise Rahul Transports",
        hi: "जैसे राहुल ट्रांसपोर्ट्स",
        en: "e.g. Rahul Transports",
      },
    },
    businessType: {
      label: {
        hinglish: "Business Type",
        hi: "बिज़नेस का प्रकार",
        en: "Business Type",
      },
      // One entry per value in BUSINESS_TYPES (validation.ts)
      options: {
        individual: {
          hinglish: "Individual",
          hi: "व्यक्तिगत",
          en: "Individual",
        },
      },
    },
  },

  errors: {
    firstName: {
      hinglish: "Apna pehla naam likhein.",
      hi: "अपना पहला नाम लिखें।",
      en: "Please enter your first name.",
    },
    lastName: {
      hinglish: "Apna surname likhein.",
      hi: "अपना उपनाम लिखें।",
      en: "Please enter your last name.",
    },
    phone: {
      hinglish: "Sahi 10 digit mobile number likhein.",
      hi: "सही 10 अंकों का मोबाइल नंबर लिखें।",
      en: "Please enter a valid 10-digit mobile number.",
    },
    email: {
      hinglish: "Sahi email address likhein.",
      hi: "सही ईमेल पता लिखें।",
      en: "Please enter a valid email address.",
    },
    businessName: {
      hinglish: "Apne business ka naam likhein.",
      hi: "अपने बिज़नेस का नाम लिखें।",
      en: "Please enter your business name.",
    },
    businessType: {
      hinglish: "Sahi business type chunein.",
      hi: "सही बिज़नेस प्रकार चुनें।",
      en: "Please choose a valid business type.",
    },
    plan: {
      hinglish: "Kripya ek Wahano Safar Suraksha plan chunein.",
      hi: "कृपया एक वाहनो सफर सुरक्षा प्लान चुनें।",
      en: "Please select a Wahano Safar Suraksha plan.",
    },
    couponEmpty: {
      hinglish: "Pehle coupon code likhein.",
      hi: "पहले कूपन कोड लिखें।",
      en: "Please enter a coupon code.",
    },
    couponGeneric: {
      hinglish: "Coupon apply nahi ho paaya. Kripya dobara try karein.",
      hi: "कूपन लागू नहीं हो सका। कृपया फिर से प्रयास करें।",
      en: "Could not apply the coupon. Please try again.",
    },
    paymentScript: {
      hinglish:
        "Payment page load nahi ho paaya. Internet check karke dobara try karein.",
      hi: "पेमेंट पेज लोड नहीं हो सका। इंटरनेट जांचकर फिर से प्रयास करें।",
      en: "Could not load the payment page. Please check your internet and try again.",
    },
    paymentCancelled: {
      hinglish:
        "Payment poora nahi hua. Aapse koi paisa nahi kata. Dobara try kar sakte hain.",
      hi: "पेमेंट पूरा नहीं हुआ। आपसे कोई पैसा नहीं कटा। आप फिर से प्रयास कर सकते हैं।",
      en: "Payment was not completed. You have not been charged. You can try again.",
    },
    paymentFailed: {
      hinglish: "Payment fail ho gaya.",
      hi: "पेमेंट विफल हो गया।",
      en: "Payment failed.",
    },
    paymentUnconfirmed: {
      hinglish:
        "Payment ho gaya hai lekin order confirm nahi ho paaya. Kripya Wahano team se is Payment ID ke saath sampark karein",
      hi: "पेमेंट हो गया है लेकिन ऑर्डर कन्फर्म नहीं हो सका। कृपया इस पेमेंट आईडी के साथ वाहनो टीम से संपर्क करें",
      en: "Your payment went through but the order could not be confirmed. Please contact the Wahano team with this Payment ID",
    },
    orderGeneric: {
      hinglish: "Order place nahi ho paaya. Kripya dobara try karein.",
      hi: "ऑर्डर नहीं हो सका। कृपया फिर से प्रयास करें।",
      en: "Could not place your order. Please try again.",
    },
  },

  // ---- Step 2 ----
  reviewStep: {
    title: {
      hinglish: "Apni Details Check Karein",
      hi: "अपनी जानकारी जांचें",
      en: "Review Your Details",
    },
    text: {
      hinglish: "Sab kuch sahi hai? Galti ho to Edit dabakar badal sakte hain.",
      hi: "सब कुछ सही है? गलती हो तो Edit दबाकर बदल सकते हैं।",
      en: "Is everything correct? Use Edit if you need to change something.",
    },
    driverTitle: {
      hinglish: "Driver Details",
      hi: "ड्राइवर विवरण",
      en: "Driver Details",
    },
    edit: { hinglish: "Edit", hi: "बदलें", en: "Edit" },
    planTitle: {
      hinglish: "Selected Wahano Safar Suraksha Plan",
      hi: "चुना हुआ वाहनो सफर सुरक्षा प्लान",
      en: "Selected Wahano Safar Suraksha Plan",
    },
    planLabel: {
      hinglish: "Wahano Safar Suraksha Plan",
      hi: "वाहनो सफर सुरक्षा प्लान",
      en: "Wahano Safar Suraksha Plan",
    },
    planPlaceholder: {
      hinglish: "Plan chunein",
      hi: "प्लान चुनें",
      en: "Select a plan",
    },
    plansLoading: {
      hinglish: "Plans load ho rahe hain...",
      hi: "प्लान लोड हो रहे हैं...",
      en: "Loading plans...",
    },
    plansError: {
      hinglish: "Plans load nahi ho paaye. Kripya dobara try karein.",
      hi: "प्लान लोड नहीं हो पाए। कृपया दोबारा प्रयास करें।",
      en: "We couldn't load the plans. Please try again.",
    },
    plansEmpty: {
      hinglish: "Abhi koi plan available nahi hai.",
      hi: "अभी कोई प्लान उपलब्ध नहीं है।",
      en: "No plans are available right now.",
    },
    back: { hinglish: "Peeche", hi: "पीछे", en: "Back" },
    next: {
      hinglish: "Checkout Par Jayein",
      hi: "चेकआउट पर जाएं",
      en: "Go to Checkout",
    },
  },

  // ---- Step 3 ----
  checkoutStep: {
    title: { hinglish: "Checkout", hi: "चेकआउट", en: "Checkout" },
    text: {
      hinglish:
        "Order check karein, agent ka coupon code (agar ho) lagayein aur order place karein.",
      hi: "ऑर्डर जांचें, एजेंट का कूपन कोड (यदि हो) लगाएं और ऑर्डर करें।",
      en: "Check your order, add your agent's coupon code (if you have one) and place the order.",
    },
    driverTitle: {
      hinglish: "Driver Details",
      hi: "ड्राइवर विवरण",
      en: "Driver Details",
    },
    planTitle: {
      hinglish: "Selected Plan",
      hi: "चुना हुआ प्लान",
      en: "Selected Plan",
    },
    couponTitle: { hinglish: "Coupon", hi: "कूपन", en: "Coupon" },
    couponPlaceholder: {
      hinglish: "Coupon code likhein",
      hi: "कूपन कोड लिखें",
      en: "Enter coupon code",
    },
    applyCoupon: {
      hinglish: "Coupon Apply Karein",
      hi: "कूपन लागू करें",
      en: "Apply Coupon",
    },
    applying: {
      hinglish: "Apply ho raha hai...",
      hi: "लागू हो रहा है...",
      en: "Applying...",
    },
    applied: { hinglish: "Applied", hi: "लागू हुआ", en: "Applied" },
    couponApplied: {
      hinglish: "Coupon lag gaya",
      hi: "कूपन लग गया",
      en: "Coupon applied",
    },
    couponAppliedNote: {
      hinglish: "Coupon ki raashi aapke total se kam kar di gayi hai.",
      hi: "कूपन की राशि आपके कुल से घटा दी गई है।",
      en: "The coupon amount has been deducted from your total.",
    },
    subtotal: { hinglish: "Plan Price", hi: "प्लान की कीमत", en: "Plan Price" },
    discount: {
      hinglish: "Coupon Discount",
      hi: "कूपन छूट",
      en: "Coupon Discount",
    },
    removeCoupon: { hinglish: "Hatayein", hi: "हटाएं", en: "Remove" },
    priceTitle: {
      hinglish: "Price Details",
      hi: "कीमत का विवरण",
      en: "Price Details",
    },
    total: {
      hinglish: "Total Payable",
      hi: "कुल देय राशि",
      en: "Total Payable",
    },
    placeOrder: {
      hinglish: "Order Place Karein",
      hi: "ऑर्डर करें",
      en: "Place Order",
    },
    payNow: {
      hinglish: "Abhi Pay Karein",
      hi: "अभी भुगतान करें",
      en: "Pay Now",
    },
    placing: {
      hinglish: "Process ho raha hai...",
      hi: "प्रोसेस हो रहा है...",
      en: "Processing...",
    },
    note: {
      hinglish:
        "Payment Razorpay ke surakshit page par hoga (UPI, card, netbanking, wallet).",
      hi: "भुगतान Razorpay के सुरक्षित पेज पर होगा (UPI, कार्ड, नेटबैंकिंग, वॉलेट)।",
      en: "Payment is made on Razorpay's secure page (UPI, card, netbanking, wallet).",
    },
  },

  // ---- Success ----
  success: {
    title: {
      hinglish: "Order mil gaya!",
      hi: "ऑर्डर प्राप्त हुआ!",
      en: "Order received!",
    },
    text: {
      hinglish:
        "Dhanyavaad! Aapka payment aur details mil gayi hain. Wahano team verification ke liye aapse jald contact karegi.",
      hi: "धन्यवाद! आपका भुगतान और जानकारी प्राप्त हो गई है। वाहनो टीम सत्यापन के लिए जल्द ही आपसे संपर्क करेगी।",
      en: "Thank you! Your payment and details have been received. The Wahano team will contact you soon for verification.",
    },
    number: {
      hinglish: "Application Number",
      hi: "आवेदन संख्या",
      en: "Application Number",
    },
    plan: { hinglish: "Plan", hi: "प्लान", en: "Plan" },
    total: { hinglish: "Total Paid", hi: "कुल भुगतान", en: "Total Paid" },
    paymentId: { hinglish: "Payment ID", hi: "पेमेंट आईडी", en: "Payment ID" },
    done: {
      hinglish: "Plans Par Wapas Jayein",
      hi: "प्लान पर वापस जाएं",
      en: "Back to plans",
    },
  },
} satisfies Record<string, unknown>;

export type CopyText = LocalizedText;
