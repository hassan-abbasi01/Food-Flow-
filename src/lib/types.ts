import type { OrderStatus as DbOrderStatus } from "@/generated/prisma/enums";

export type LatLng = [lat: number, lng: number];
export type OrderStatus = DbOrderStatus;

export type OptionGroupView = {
  id: string;
  name: string;
  minChoices: number;
  maxChoices: number;
  options: { id: string; name: string; price: number }[];
};

export type MenuItemView = {
  id: string;
  name: string;
  description: string;
  /** Whole Pakistani rupees. Never use decimals for money. */
  price: number;
  image: string;
  category: string;
  available: boolean;
  optionGroups: OptionGroupView[];
};

export type RestaurantSummary = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  cuisines: string[];
  image: string;
  /** null until the first review */
  rating: number | null;
  reviewCount: number;
  etaMinutes: [min: number, max: number];
  deliveryFee: number;
  area: string;
  city: string;
  hours: string;
  isOpen: boolean;
};

export type RestaurantDetails = RestaurantSummary & {
  about: string;
  address: string;
  phone: string;
  menu: MenuItemView[];
  reviews: { id: string; author: string; rating: number; text: string; when: string }[];
};
