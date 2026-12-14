import {
  Building2,
  CheckCircle2,
  Mail,
  MapPin,
  PhoneCall,
  User,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import callbackData from "@/insurance/data/home/callback.json";
import siteData from "@/insurance/data/common/site.json";
import { useInsuranceText } from "@/insurance/i18n/useInsuranceText";
import { submitEnquiry } from "@/services/enquiryService";

// Messages shown under the button after the form is sent (same 3 languages as the rest of the page)
const SENDING_TEXT = {
  hinglish: "Bhej rahe hain...",
  hi: "भेजा जा रहा है...",
  en: "Sending...",
};

const SUCCESS_TEXT = {
  hinglish: "Dhanyavaad! Hamari team jaldi hi aapko call karegi.",
  hi: "धन्यवाद! हमारी टीम जल्द ही आपको कॉल करेगी।",
  en: "Thank you! Our team will call you shortly.",
};

export function CallbackRequestSection() {
  const { getText } = useInsuranceText();
  const sectionRef = useRef<HTMLElement>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  // Hidden anti-spam field: real visitors never see or fill it
  const [website, setWebsite] = useState("");

  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -60px 0px",
      },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const handlePhoneChange = (value: string) => {
    setPhone(value.replace(/\D/g, "").slice(0, 10));
  };

  // Saves the lead in the database; it then shows up in the Enquiry tab of the admin and agent panels
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSending) return;

    setIsSending(true);
    setIsSent(false);
    setSubmitError("");

    try {
      await submitEnquiry({ name: name.trim(), phone, website });

      setName("");
      setPhone("");
      setIsSent(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSending(false);
    }
  };

  const callablePhone = siteData.support.phone.replace(
    /[^\d+]/g,
    "",
  );

  return (
    <section
      ref={sectionRef}
      id="callback-request"
      className="scroll-mt-16 bg-[#f8fbf9] py-8 sm:scroll-mt-24 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[24px] bg-emerald-700 shadow-2xl shadow-emerald-900/10 sm:rounded-[30px]">
          <div className="grid lg:grid-cols-[1fr_0.85fr]">
            <div
              className={`relative overflow-hidden p-5 text-white transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none sm:p-8 lg:col-start-1 lg:row-start-1 lg:p-12 lg:pb-0 ${
                isVisible
                  ? "translate-y-0 opacity-100 lg:translate-x-0"
                  : "translate-y-4 opacity-0 lg:translate-y-0 lg:-translate-x-8"
              }`}
            >
              <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/5" />
              <div className="pointer-events-none absolute -bottom-32 right-0 h-80 w-80 rounded-full bg-emerald-500/25" />

              <div className="relative z-10">
                <div className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.12em] text-emerald-100 lg:text-xs lg:tracking-[0.18em]">
                  <PhoneCall className="h-4 w-4" />
                  {getText(callbackData.eyebrow)}
                </div>

                <h2 className="mt-2.5 max-w-2xl text-[1.7rem] font-black leading-[1.12] tracking-[-0.04em] sm:mt-5 sm:text-4xl lg:text-[2.8rem] lg:leading-[1.08]">
                  {getText(callbackData.title)}
                </h2>

                <p className="mt-5 hidden max-w-xl text-base leading-7 text-emerald-50/90 lg:block">
                  {getText(callbackData.description)}
                </p>
              </div>
            </div>

            <div
              className={`flex items-center bg-white p-4 transition-all delay-150 duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none sm:p-7 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:p-9 ${
                isVisible
                  ? "translate-y-0 opacity-100 lg:translate-x-0"
                  : "translate-y-4 opacity-0 lg:translate-y-0 lg:translate-x-8"
              }`}
            >
              <form
                onSubmit={handleSubmit}
                className="relative w-full overflow-hidden rounded-[20px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/40 sm:rounded-[24px] sm:p-6"
              >
                <div>
                  <label
                    htmlFor="callback-name"
                    className="text-sm font-bold text-slate-700 lg:text-xs"
                  >
                    {getText(callbackData.form.name.label)}
                  </label>

                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition-all duration-300 focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-100">
                    <User className="h-4 w-4 shrink-0 text-slate-400" />

                    <input
                      id="callback-name"
                      type="text"
                      value={name}
                      onChange={(event) =>
                        setName(event.target.value)
                      }
                      required
                      autoComplete="name"
                      placeholder={getText(
                        callbackData.form.name.placeholder,
                      )}
                      className="h-11 w-full bg-transparent text-base text-slate-950 outline-none placeholder:text-slate-400 sm:h-12 lg:text-sm"
                    />
                  </div>
                </div>

                <div className="mt-4 sm:mt-5">
                  <label
                    htmlFor="callback-phone"
                    className="text-sm font-bold text-slate-700 lg:text-xs"
                  >
                    {getText(callbackData.form.phone.label)}
                  </label>

                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition-all duration-300 focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-100">
                    <PhoneCall className="h-4 w-4 shrink-0 text-slate-400" />

                    <div className="border-r border-slate-200 pr-3 text-sm font-bold text-slate-600 lg:text-xs">
                      +91
                    </div>

                    <input
                      id="callback-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(event) =>
                        handlePhoneChange(event.target.value)
                      }
                      required
                      minLength={10}
                      maxLength={10}
                      pattern="[6-9][0-9]{9}"
                      title="10-digit mobile number"
                      autoComplete="tel"
                      placeholder={getText(
                        callbackData.form.phone.placeholder,
                      )}
                      className="h-11 w-full bg-transparent text-base text-slate-950 outline-none placeholder:text-slate-400 sm:h-12 lg:text-sm"
                    />
                  </div>
                </div>

                {/* Honeypot (anti-spam): hidden from people, bots tend to fill it */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor="callback-website">Website</label>
                  <input
                    id="callback-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(event) => setWebsite(event.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSending}
                  className="group mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-base font-black text-white shadow-lg shadow-emerald-600/20 transition-all duration-300 hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:opacity-70 sm:mt-6 sm:min-h-12 lg:text-sm"
                >
                  <PhoneCall className="h-4 w-4" />
                  {isSending ? getText(SENDING_TEXT) : getText(callbackData.form.button)}
                </button>

                {isSent && (
                  <p
                    role="status"
                    className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-800"
                  >
                    {getText(SUCCESS_TEXT)}
                  </p>
                )}

                {submitError && (
                  <p
                    role="alert"
                    className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-700"
                  >
                    {submitError}
                  </p>
                )}

                <p className="mt-3 text-center text-xs leading-5 text-slate-500 sm:mt-4 lg:text-[10px] lg:leading-5 lg:text-slate-400">
                  {getText(callbackData.form.privacyNote)}
                </p>
              </form>
            </div>

            <div className="hidden p-5 pt-4 text-white sm:p-8 lg:col-start-1 lg:row-start-2 lg:block lg:px-12 lg:pb-12 lg:pt-6">
              <div className="space-y-3">
                {callbackData.points.map((point, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>

                    <span className="text-sm font-semibold">
                      {getText(point)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                <h3 className="text-xs font-black uppercase tracking-[0.15em] text-emerald-100">
                  {getText(callbackData.contact.title)}
                </h3>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <ContactItem
                    icon={<Building2 className="h-4 w-4" />}
                    label={getText(
                      callbackData.contact.businessLabel,
                    )}
                    value={siteData.contact.businessName}
                  />

                  <ContactItem
                    icon={<PhoneCall className="h-4 w-4" />}
                    label={getText(
                      callbackData.contact.phoneLabel,
                    )}
                    value={siteData.support.phone}
                    href={
                      callablePhone
                        ? `tel:${callablePhone}`
                        : undefined
                    }
                  />

                  <ContactItem
                    icon={<Mail className="h-4 w-4" />}
                    label={getText(
                      callbackData.contact.emailLabel,
                    )}
                    value={siteData.support.email}
                    href={`mailto:${siteData.support.email}`}
                  />

                  <ContactItem
                    icon={<MapPin className="h-4 w-4" />}
                    label={getText(
                      callbackData.contact.addressLabel,
                    )}
                    value={siteData.contact.address}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactItem({
  icon,
  label,
  value,
  href,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[9px] font-bold uppercase tracking-wide text-emerald-100/70">
          {label}
        </p>

        <p className="mt-0.5 break-words text-xs font-bold leading-5 text-white">
          {value}
        </p>
      </div>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        className="flex items-start gap-3 rounded-xl transition-opacity hover:opacity-80"
      >
        {content}
      </a>
    );
  }

  return <div className="flex items-start gap-3">{content}</div>;
}