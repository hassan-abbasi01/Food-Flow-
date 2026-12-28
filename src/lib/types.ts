/** Shapes shared by the screens. Module 4 maps Prisma rows to these types. */

export type LatLng = [lat: number, lng: number];

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  /** Whole Pakistani rupees. Never use decimals for money. */
  price: number;
  image: string;
  category: string;
  available: boolean;
};

export type Review = { author: string; rating: number; text: string; when: string };

export type Restaurant = {
  slug: string;
  name: string;
  tagline: string;
  about: string;
  cuisines: string[];
  image: string;
  rating: number;
  reviewCount: number;
  etaMinutes: [min: number, max: number];
  deliveryFee: number;
  area: string;
  hours: string;
  isOpen: boolean;
  menu: MenuItem[];
  reviews: Review[];
};

/** Enough for a card in a list, without sending the whole menu to the browser. */
export type RestaurantSummary = Omit<Restaurant, "menu" | "reviews" | "about" | "hours">;

export type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "PREPARING"
  | "READY_FOR_PICKUP"
  | "PICKED_UP"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "REJECTED"
  | "CANCELLED"
  | "DELIVERY_FAILED";

export type OrderLine = { name: string; quantity: number; unitPrice: number };

export type TrackedOrder = {
  id: string;
  status: OrderStatus;
  history: { status: OrderStatus; at: string }[];
  restaurant: { name: string; address: string; position: LatLng };
  customer: { name: string; address: string; note: string; position: LatLng };
  rider: { name: string; rating: number; deliveries: number; vehicle: string; plate: string };
  lines: OrderLine[];
  deliveryFee: number;
  paymentLabel: string;
  route: LatLng[];
};
