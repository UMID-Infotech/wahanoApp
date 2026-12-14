// wahano-insurance/src/insurance/components/AgentRequestForm.tsx
//
// "Become an agent" request form shown on /insurance/become-agent.
// Mobile-first: single column on phones, 16px inputs (no iOS zoom on focus),
// 48px tap targets and a full-width submit button. Texts follow the selected
// language (Hinglish / Hindi / English).
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  Mail,
  MessageSquareText,
  PhoneCall,
  Send,
  User,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import {
  useInsuranceText,
  type LocalizedText,
} from "@/insurance/i18n/useInsuranceText";
import { ApiError } from "@/services/api";
import { registerAgent } from "@/services/agentService";

// Keep in sync with AGENT_LIMITS in server/models/Agent.ts
const LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  passwordMin: 8,
  passwordMax: 72,
  messageMin: 5,
  messageMax: 1000,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[6-9]\d{9}$/;

type FieldName = "name" | "email" | "phone" | "password" | "message";
type FieldErrors = Partial<Record<FieldName, LocalizedText>>;

const COPY = {
  title: {
    hinglish: "Agent Request Form",
    hi: "एजेंट अनुरोध फ़ॉर्म",
    en: "Agent Request Form",
  },
  subtitle: {
    hinglish: "Apni details bharein. Wahano team aapse jald contact karegi.",
    hi: "अपनी जानकारी भरें। वाहनो टीम जल्द ही आपसे संपर्क करेगी।",
    en: "Fill in your details. The Wahano team will contact you soon.",
  },
  name: {
    label: { hinglish: "Aapka Naam", hi: "आपका नाम", en: "Your Name" },
    placeholder: {
      hinglish: "Poora naam likhein",
      hi: "अपना पूरा नाम लिखें",
      en: "Enter your full name",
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
  password: {
    label: { hinglish: "Password", hi: "पासवर्ड", en: "Password" },
    placeholder: {
      hinglish: "Kam se kam 8 akshar",
      hi: "कम से कम 8 अक्षर",
      en: "At least 8 characters",
    },
    hint: {
      hinglish:
        "Account activate hone ke baad aap isi password se login karenge.",
      hi: "अकाउंट सक्रिय होने के बाद आप इसी पासवर्ड से लॉगिन करेंगे।",
      en: "You will use this password to log in once your account is activated.",
    },
  },
  message: {
    label: { hinglish: "Message", hi: "संदेश", en: "Message" },
    placeholder: {
      hinglish: "Apne baare mein kuch likhein (jaise shehar, experience)",
      hi: "अपने बारे में कुछ लिखें (जैसे शहर, अनुभव)",
      en: "Tell us a little about yourself (city, experience)",
    },
  },
  button: {
    hinglish: "Request Bhejein",
    hi: "अनुरोध भेजें",
    en: "Submit Request",
  },
  submitting: {
    hinglish: "Bhej rahe hain...",
    hi: "भेजा जा रहा है...",
    en: "Submitting...",
  },
  privacy: {
    hinglish: "Aapki details sirf agent request ke liye use ki jayengi.",
    hi: "आपकी जानकारी केवल एजेंट अनुरोध के लिए उपयोग की जाएगी।",
    en: "Your details will only be used for your agent request.",
  },
  errors: {
    name: {
      hinglish: "Apna poora naam likhein.",
      hi: "अपना पूरा नाम लिखें।",
      en: "Please enter your full name.",
    },
    email: {
      hinglish: "Sahi email address likhein.",
      hi: "सही ईमेल पता लिखें।",
      en: "Please enter a valid email address.",
    },
    phone: {
      hinglish: "Sahi 10 digit mobile number likhein.",
      hi: "सही 10 अंकों का मोबाइल नंबर लिखें।",
      en: "Please enter a valid 10-digit mobile number.",
    },
    password: {
      hinglish: "Password kam se kam 8 akshar ka rakhein.",
      hi: "पासवर्ड कम से कम 8 अक्षर का रखें।",
      en: "Password must be at least 8 characters.",
    },
    message: {
      hinglish: "Apna message likhein (kam se kam 5 akshar).",
      hi: "अपना संदेश लिखें (कम से कम 5 अक्षर)।",
      en: "Please write a short message (at least 5 characters).",
    },
    generic: {
      hinglish: "Request nahi bhej paaye. Kripya dobara try karein.",
      hi: "अनुरोध नहीं भेजा जा सका। कृपया फिर से प्रयास करें।",
      en: "Could not submit your request. Please try again.",
    },
  },
  success: {
    title: {
      hinglish: "Request mil gayi!",
      hi: "अनुरोध प्राप्त हुआ!",
      en: "Request received!",
    },
    text: {
      hinglish:
        "Dhanyavaad! Wahano team aapka account review karke activate karegi aur aapse contact karegi.",
      hi: "धन्यवाद! वाहनो टीम आपका अकाउंट जांचकर सक्रिय करेगी और आपसे संपर्क करेगी।",
      en: "Thank you! The Wahano team will review and activate your account, and contact you.",
    },
    again: {
      hinglish: "Ek aur request bhejein",
      hi: "एक और अनुरोध भेजें",
      en: "Send another request",
    },
  },
};

const inputWrapperClass =
  "flex items-center gap-3 rounded-xl border bg-slate-50 px-4 transition-all duration-300 focus-within:bg-white focus-within:ring-4";

const inputClass =
  "h-12 w-full min-w-0 bg-transparent text-base text-slate-950 outline-none placeholder:text-slate-400";

const wrapperTone = (hasError: boolean) =>
  hasError
    ? "border-red-400 focus-within:border-red-500 focus-within:ring-red-100"
    : "border-slate-200 focus-within:border-emerald-500 focus-within:ring-emerald-100";

export function AgentRequestForm() {
  const { getText } = useInsuranceText();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot — must stay empty

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const clearError = (field: FieldName) =>
    setErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current,
    );

  const handlePhoneChange = (value: string) => {
    setPhone(value.replace(/\D/g, "").slice(0, 10));
    clearError("phone");
  };

  const validate = (): FieldErrors => {
    const found: FieldErrors = {};

    const trimmedName = name.trim();
    if (
      trimmedName.length < LIMITS.nameMin ||
      trimmedName.length > LIMITS.nameMax
    ) {
      found.name = COPY.errors.name;
    }

    const trimmedEmail = email.trim();
    if (
      !EMAIL_PATTERN.test(trimmedEmail) ||
      trimmedEmail.length > LIMITS.emailMax
    ) {
      found.email = COPY.errors.email;
    }

    if (!PHONE_PATTERN.test(phone)) {
      found.phone = COPY.errors.phone;
    }

    if (
      password.length < LIMITS.passwordMin ||
      password.length > LIMITS.passwordMax
    ) {
      found.password = COPY.errors.password;
    }

    const trimmedMessage = message.trim();
    if (
      trimmedMessage.length < LIMITS.messageMin ||
      trimmedMessage.length > LIMITS.messageMax
    ) {
      found.message = COPY.errors.message;
    }

    return found;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) return;

    const found = validate();
    setErrors(found);
    setSubmitError("");

    if (Object.keys(found).length > 0) {
      // Bring the first invalid field into view / focus (important on small screens)
      const firstInvalid = (
        ["name", "email", "phone", "password", "message"] as const
      ).find((f) => found[f]);
      if (firstInvalid)
        document.getElementById(`agent-${firstInvalid}`)?.focus();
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
        website,
      });

      setIsSubmitted(true);
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setMessage("");
    } catch (error) {
      // 409 = "account already exists" — that message is worth showing as-is
      setSubmitError(
        error instanceof ApiError && error.status === 409
          ? error.message
          : getText(COPY.errors.generic),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="agent-request-form"
      aria-labelledby="agent-request-title"
      className="mt-6 scroll-mt-20 rounded-[24px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/40 sm:p-7"
    >
      {isSubmitted ? (
        <div
          className="flex flex-col items-center py-6 text-center sm:py-8"
          role="status"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </div>

          <h2 className="mt-4 text-xl font-black tracking-[-0.02em] text-slate-950">
            {getText(COPY.success.title)}
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
            {getText(COPY.success.text)}
          </p>

          <button
            type="button"
            onClick={() => setIsSubmitted(false)}
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-emerald-200 px-5 text-sm font-black text-emerald-700 transition hover:bg-emerald-50 focus:outline-none focus:ring-4 focus:ring-emerald-100 sm:w-auto"
          >
            {getText(COPY.success.again)}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <h2
            id="agent-request-title"
            className="text-xl font-black leading-tight tracking-[-0.02em] text-slate-950 sm:text-2xl"
          >
            {getText(COPY.title)}
          </h2>

          <p className="mt-1.5 text-sm leading-6 text-slate-600">
            {getText(COPY.subtitle)}
          </p>

          <div className="mt-5 space-y-4 sm:mt-6 sm:space-y-5">
            <Field
              id="agent-name"
              label={getText(COPY.name.label)}
              error={errors.name ? getText(errors.name) : ""}
            >
              <div
                className={`${inputWrapperClass} ${wrapperTone(Boolean(errors.name))}`}
              >
                <User className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  id="agent-name"
                  type="text"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    clearError("name");
                  }}
                  maxLength={LIMITS.nameMax}
                  autoComplete="name"
                  enterKeyHint="next"
                  placeholder={getText(COPY.name.placeholder)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "agent-name-error" : undefined
                  }
                  disabled={isSubmitting}
                  className={inputClass}
                />
              </div>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field
                id="agent-email"
                label={getText(COPY.email.label)}
                error={errors.email ? getText(errors.email) : ""}
              >
                <div
                  className={`${inputWrapperClass} ${wrapperTone(Boolean(errors.email))}`}
                >
                  <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    id="agent-email"
                    type="email"
                    inputMode="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      clearError("email");
                    }}
                    maxLength={LIMITS.emailMax}
                    autoComplete="email"
                    autoCapitalize="none"
                    enterKeyHint="next"
                    placeholder={getText(COPY.email.placeholder)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "agent-email-error" : undefined
                    }
                    disabled={isSubmitting}
                    className={inputClass}
                  />
                </div>
              </Field>

              <Field
                id="agent-phone"
                label={getText(COPY.phone.label)}
                error={errors.phone ? getText(errors.phone) : ""}
              >
                <div
                  className={`${inputWrapperClass} ${wrapperTone(Boolean(errors.phone))}`}
                >
                  <PhoneCall className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="border-r border-slate-200 pr-3 text-sm font-bold text-slate-600">
                    +91
                  </span>
                  <input
                    id="agent-phone"
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(event) => handlePhoneChange(event.target.value)}
                    maxLength={10}
                    autoComplete="tel-national"
                    enterKeyHint="next"
                    placeholder={getText(COPY.phone.placeholder)}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? "agent-phone-error" : undefined
                    }
                    disabled={isSubmitting}
                    className={inputClass}
                  />
                </div>
              </Field>
            </div>

            <Field
              id="agent-password"
              label={getText(COPY.password.label)}
              error={errors.password ? getText(errors.password) : ""}
            >
              <div
                className={`${inputWrapperClass} ${wrapperTone(Boolean(errors.password))}`}
              >
                <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  id="agent-password"
                  type="password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearError("password");
                  }}
                  maxLength={LIMITS.passwordMax}
                  autoComplete="new-password"
                  enterKeyHint="next"
                  placeholder={getText(COPY.password.placeholder)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "agent-password-error" : undefined
                  }
                  disabled={isSubmitting}
                  className={inputClass}
                />
              </div>

              {!errors.password && (
                <p className="mt-1.5 text-xs text-slate-500">
                  {getText(COPY.password.hint)}
                </p>
              )}
            </Field>

            <Field
              id="agent-message"
              label={getText(COPY.message.label)}
              error={errors.message ? getText(errors.message) : ""}
            >
              <div
                className={`${inputWrapperClass} ${wrapperTone(Boolean(errors.message))} items-start py-3`}
              >
                <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <textarea
                  id="agent-message"
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value);
                    clearError("message");
                  }}
                  rows={4}
                  maxLength={LIMITS.messageMax}
                  placeholder={getText(COPY.message.placeholder)}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "agent-message-error" : undefined
                  }
                  disabled={isSubmitting}
                  className="min-h-24 w-full min-w-0 resize-none bg-transparent text-base leading-6 text-slate-950 outline-none placeholder:text-slate-400"
                />
              </div>

              <p className="mt-1 text-right text-[11px] font-semibold text-slate-400">
                {message.length}/{LIMITS.messageMax}
              </p>
            </Field>

            {/* Honeypot: hidden from people and screen readers, bots tend to fill it */}
            <div
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
            >
              <label>
                Website
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </label>
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-semibold leading-5 text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-base font-black text-white shadow-lg shadow-emerald-600/20 transition-all duration-300 hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:opacity-70 sm:mt-6"
          >
            <Send className="h-4 w-4" />
            {isSubmitting ? getText(COPY.submitting) : getText(COPY.button)}
          </button>

          <p className="mt-3 text-center text-xs leading-5 text-slate-500">
            {getText(COPY.privacy)}
          </p>
        </form>
      )}
    </section>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-bold text-slate-700"
      >
        {label}
      </label>

      {children}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs font-semibold text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
