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
  termsActive?: boolean;
  terms?: string;
  promotion?: string;
  features?: string[];
  benefits?: string[];
}
export interface Website {
  services: Service[];
  content: Copy[];
  banners: Banner[];
}
