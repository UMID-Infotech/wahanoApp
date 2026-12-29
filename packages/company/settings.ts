export type PublicCompany = {
  brandName: string;
  companyName: string;
  websiteUrl: string;
  callingNumber: string;
  whatsappNumber: string;
  grievanceNumber: string;
  supportEmail: string;
  address: string;
  cin: string;
  logoUrl: string;
};
export type CompanyRecord = PublicCompany & {
  version: number;
  adminEmails: string[];
  updatedAt: string;
  updatedBy: string | null;
};
export const whatsappLink = (number: string) =>
  "https://wa.me/" + number.replace(/\D/g, "");
