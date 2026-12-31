import type { Service } from "./serviceMaster";
export interface Banner {
  _id: string;
  service: string;
  title: string;
  image: string;
  mobileImage?: string;
  cta?: string;
  link?: string;
  placement?: "home" | "service";
  startsAt?: string;
  endsAt?: string;
  active: boolean;
  order: number;
  updatedAt?: string;
}
export interface Copy {
  _id?: string;
  updatedAt?: string;
  service: string;
  locale: string;
  instructions?: string;
  promotion?: string;
  features?: string[];
  benefits?: string[];
}
export interface Website {
  services: Service[];
  content: Copy[];
  banners: Banner[];
}

export const termLanguages = [
  { id: "en", label: "English" },
  { id: "hi", label: "Hindi" },
  { id: "hinglish", label: "Hinglish" },
] as const;
export type TermLocale = (typeof termLanguages)[number]["id"];
export type TermText = Record<TermLocale, string>;
export type ServiceTerms = TermText & {
  serviceId: string;
  name: string;
  code: string;
  active: boolean;
};
export type GlobalTerms = TermText & {
  serviceTerms?: ServiceTerms[];
  _id: number;
  publishedAt: string;
};
export type TermsAcceptance = {
  serviceId?: string;
  version: number;
  locale: TermLocale;
  accepted: true;
};
export function resolveTerms(
  current: GlobalTerms | null | undefined,
  requested: TermLocale,
) {
  if (!current?.en?.trim()) return;
  const locale = current[requested]?.trim() ? requested : "en";
  return { locale, text: current[locale], version: current._id };
}

export type SectionText = { en: string; hi: string; hinglish: string };
export type WebsiteSections = {
  footerDescription: SectionText;
  callbackTitle: SectionText;
  callbackDescription: SectionText;
  callbackEyebrow: SectionText;
  benefits: { icon: string; title: SectionText; description: SectionText }[];
};
export const websiteSectionsKey = ["website-sections"] as const;
export const emptySectionText = (): SectionText => ({
  en: "",
  hi: "",
  hinglish: "",
});
export function blankWebsiteSections(): WebsiteSections {
  return {
    footerDescription: emptySectionText(),
    callbackTitle: emptySectionText(),
    callbackDescription: emptySectionText(),
    callbackEyebrow: emptySectionText(),
    benefits: [],
  };
}
