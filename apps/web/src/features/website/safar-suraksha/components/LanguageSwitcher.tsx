import { Check, ChevronDown, Languages } from "lucide-react";

import { useEffect, useRef, useState } from "react";

import languageConfig from "@/features/website/safar-suraksha/data/common/languages.json";
import headerData from "@/features/website/safar-suraksha/data/home/header.json";

import {
  useSafarSurakshaLanguage,
  type SafarSurakshaLanguage,
} from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageContext";

import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";

export function LanguageSwitcher() {
  const { language, setLanguage } = useSafarSurakshaLanguage();

  const { getText } = useSafarSurakshaText();

  const [open, setOpen] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);

  const selectedLanguage = languageConfig.languages.find(
    (item) => item.code === language,
  );

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const selectLanguage = (code: string) => {
    setLanguage(code as SafarSurakshaLanguage);

    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-copy-200 bg-paper px-3 text-sm font-semibold text-copy-700 shadow-sm transition hover:border-brand-300 hover:bg-brand-50"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Languages className="h-4 w-4 text-brand-600" />

        <span className="hidden sm:inline">
          {selectedLanguage?.nativeLabel}
        </span>

        <ChevronDown
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-[100] w-52 overflow-hidden rounded-2xl border border-copy-200 bg-paper p-2 shadow-xl">
          <div className="px-3 py-2">
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-copy-400">
              {getText(headerData.languageDropdown.title)}
            </p>
          </div>

          <div className="space-y-1">
            {languageConfig.languages.map((option) => {
              const active = option.code === language;

              return (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => selectLanguage(option.code)}
                  className={`
                      flex w-full
                      items-center
                      justify-between
                      rounded-xl
                      px-3 py-2.5
                      text-left
                      transition
                      ${active ? "bg-brand-50 text-brand-700" : "text-copy-700 hover:bg-copy-50"}
                    `}
                >
                  <div>
                    <div className="text-sm font-bold">
                      {option.nativeLabel}
                    </div>

                    {option.nativeLabel !== option.label && (
                      <div className="mt-0.5 text-[10px] text-copy-400">
                        {option.label}
                      </div>
                    )}
                  </div>

                  {active && <Check className="h-4 w-4 text-brand-600" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
