//
// Step 1 — the driver's details. Only the fields of Lawyered's Register Subscriber API are asked:
// first name, last name, phone, email, business name and business type.
import {
  ArrowRight,
  Briefcase,
  Building2,
  Mail,
  PhoneCall,
  User,
} from "lucide-react";
import type { FormEvent } from "react";

import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";

import { COPY } from "./copy";
import { Field } from "./fields";
import {
  inputClass,
  inputWrapperClass,
  primaryButtonClass,
  wrapperTone,
} from "./fieldUtils";
import {
  BUSINESS_TYPES,
  LIMITS,
  type DriverErrors,
  type DriverField,
  type DriverForm,
} from "./validation";

interface StepDriverProps {
  driver: DriverForm;
  errors: DriverErrors;
  onChange: (field: DriverField, value: string) => void;
  onNext: () => void;
  phoneLocked?: boolean;
  busy?: boolean;
}

export function StepDriver({
  driver,
  errors,
  onChange,
  onNext,
  phoneLocked = false,
  busy = false,
}: StepDriverProps) {
  const { getText } = useSafarSurakshaText();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onNext();
  };

  const wrapper = (field: DriverField) =>
    `${inputWrapperClass} ${wrapperTone(Boolean(errors[field]))}`;
  const error = (field: DriverField) =>
    errors[field] ? getText(COPY.errors[field]) : "";

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2 className="text-xl font-black leading-tight tracking-[-0.02em] text-ink sm:text-2xl">
        {getText(COPY.driverStep.title)}
      </h2>
      <p className="mt-1.5 text-sm leading-6 text-copy-600">
        {getText(COPY.driverStep.text)}
      </p>

      <div className="mt-5 space-y-4 sm:mt-6 sm:space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          <Field
            id="gi-first-name"
            label={getText(COPY.fields.firstName.label)}
            error={error("firstName")}
          >
            <div className={wrapper("firstName")}>
              <User className="h-4 w-4 shrink-0 text-copy-400" />
              <input
                id="gi-first-name"
                type="text"
                value={driver.firstName}
                onChange={(event) => onChange("firstName", event.target.value)}
                maxLength={LIMITS.partNameMax}
                autoComplete="given-name"
                enterKeyHint="next"
                placeholder={getText(COPY.fields.firstName.placeholder)}
                aria-invalid={Boolean(errors.firstName)}
                aria-describedby={
                  errors.firstName ? "gi-first-name-error" : undefined
                }
                className={inputClass}
              />
            </div>
          </Field>

          <Field
            id="gi-last-name"
            label={getText(COPY.fields.lastName.label)}
            error={error("lastName")}
          >
            <div className={wrapper("lastName")}>
              <User className="h-4 w-4 shrink-0 text-copy-400" />
              <input
                id="gi-last-name"
                type="text"
                value={driver.lastName}
                onChange={(event) => onChange("lastName", event.target.value)}
                maxLength={LIMITS.partNameMax}
                autoComplete="family-name"
                enterKeyHint="next"
                placeholder={getText(COPY.fields.lastName.placeholder)}
                aria-invalid={Boolean(errors.lastName)}
                aria-describedby={
                  errors.lastName ? "gi-last-name-error" : undefined
                }
                className={inputClass}
              />
            </div>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          <Field
            id="gi-phone"
            label={getText(COPY.fields.phone.label)}
            error={error("phone")}
          >
            <div className={wrapper("phone")}>
              <PhoneCall className="h-4 w-4 shrink-0 text-copy-400" />
              <span className="border-r border-copy-200 pr-3 text-sm font-bold text-copy-600">
                +91
              </span>
              <input
                id="gi-phone"
                readOnly={phoneLocked}
                type="tel"
                inputMode="numeric"
                value={driver.phone}
                onChange={(event) =>
                  onChange(
                    "phone",
                    event.target.value.replace(/\D/g, "").slice(0, 10),
                  )
                }
                maxLength={10}
                autoComplete="tel-national"
                enterKeyHint="next"
                placeholder={getText(COPY.fields.phone.placeholder)}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "gi-phone-error" : undefined}
                className={inputClass}
              />
            </div>
          </Field>

          <Field
            id="gi-email"
            label={getText(COPY.fields.email.label)}
            error={error("email")}
          >
            <div className={wrapper("email")}>
              <Mail className="h-4 w-4 shrink-0 text-copy-400" />
              <input
                id="gi-email"
                type="email"
                inputMode="email"
                value={driver.email}
                onChange={(event) => onChange("email", event.target.value)}
                maxLength={LIMITS.emailMax}
                autoComplete="email"
                autoCapitalize="none"
                enterKeyHint="next"
                placeholder={getText(COPY.fields.email.placeholder)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "gi-email-error" : undefined}
                className={inputClass}
              />
            </div>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          <Field
            id="gi-business-name"
            label={getText(COPY.fields.businessName.label)}
            error={error("businessName")}
          >
            <div className={wrapper("businessName")}>
              <Building2 className="h-4 w-4 shrink-0 text-copy-400" />
              <input
                id="gi-business-name"
                type="text"
                value={driver.businessName}
                onChange={(event) =>
                  onChange("businessName", event.target.value)
                }
                maxLength={LIMITS.businessNameMax}
                autoComplete="organization"
                enterKeyHint="done"
                placeholder={getText(COPY.fields.businessName.placeholder)}
                aria-invalid={Boolean(errors.businessName)}
                aria-describedby={
                  errors.businessName ? "gi-business-name-error" : undefined
                }
                className={inputClass}
              />
            </div>
          </Field>

          <Field
            id="gi-business-type"
            label={getText(COPY.fields.businessType.label)}
            error={error("businessType")}
          >
            <div className={wrapper("businessType")}>
              <Briefcase className="h-4 w-4 shrink-0 text-copy-400" />
              <select
                id="gi-business-type"
                value={driver.businessType}
                onChange={(event) =>
                  onChange("businessType", event.target.value)
                }
                aria-invalid={Boolean(errors.businessType)}
                aria-describedby={
                  errors.businessType ? "gi-business-type-error" : undefined
                }
                className={`${inputClass} cursor-pointer`}
              >
                {BUSINESS_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {getText(COPY.fields.businessType.options[type])}
                  </option>
                ))}
              </select>
            </div>
          </Field>
        </div>
      </div>

      <div className="mt-6 flex sm:justify-end">
        <button type="submit" disabled={busy} className={primaryButtonClass}>
          {getText(COPY.driverStep.next)}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
