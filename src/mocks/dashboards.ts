import type { OrderStatus } from "@/lib/types";

export type SeriesPoint = { label: string; value: number };
export type KitchenOrder = {
  id: string;
  customer: string;
  items: string[];
  total: number;
  minutesAgo: number;
  stage: "new" | "preparing" | "ready";
  rider?: string;
};

export const ownerDashboard = {
  restaurantName: "Burger House",
  sales: [
    { label: "Mon", value: 15200 },
    { label: "Tue", value: 14100 },
    { label: "Wed", value: 17800 },
    { label: "Thu", value: 16900 },
    { label: "Fri", value: 24600 },
    { label: "Sat", value: 22300 },
    { label: "Sun", value: 19400 },
  ] satisfies SeriesPoint[],
  ordersThisWeek: 245,
  averagePrepMinutes: 14,
  rating: 4.5,
  topItems: [
    { label: "Classic Burger", value: 96 },
    { label: "Zinger Burger", value: 81 },
    { label: "French Fries", value: 74 },
    { label: "Cheese Burger", value: 52 },
    { label: "Iced Tea", value: 38 },
  ] satisfies SeriesPoint[],
  kitchen: [
    { id: "FF12351", customer: "Usman T.", items: ["2 × Zinger Burger", "1 × French Fries"], total: 1430, minutesAgo: 1, stage: "new" },
    { id: "FF12350", customer: "Maryam S.", items: ["1 × Burger and Fries Deal"], total: 730, minutesAgo: 3, stage: "new" },
    { id: "FF12348", customer: "Fahad N.", items: ["3 × Classic Burger", "2 × Iced Tea"], total: 1730, minutesAgo: 9, stage: "preparing" },
    { id: "FF12347", customer: "Zara I.", items: ["1 × Cheese Burger", "1 × Chicken Strips"], total: 1080, minutesAgo: 12, stage: "preparing" },
    { id: "FF12346", customer: "Omar J.", items: ["2 × Classic Burger"], total: 980, minutesAgo: 18, stage: "ready", rider: "Kashif Mehmood" },
  ] satisfies KitchenOrder[],
};

export const riderDashboard = {
  today: { earnings: 3250, deliveries: 13, onlineHours: "6h 20m" },
  recent: [
    { id: "FF12331", from: "Pizza Palace", to: "F-10/2", earned: 260, at: "6:12 PM" },
    { id: "FF12322", from: "Green Bowl", to: "E-11/3", earned: 210, at: "5:28 PM" },
    { id: "FF12309", from: "Burger House", to: "F-6/1", earned: 240, at: "4:41 PM" },
  ],
};

export type AdminOrder = { id: string; restaurant: string; customer: string; rider: string | null; total: number; status: OrderStatus };
export type Application = { id: string; kind: "Restaurant" | "Rider"; name: string; detail: string; submitted: string };

export const adminDashboard = {
  totals: { restaurants: 120, users: 12450, ridersOnline: 86, codToCollect: 214600 },
  orders: [
    { label: "Mon", value: 6120 },
    { label: "Tue", value: 5980 },
    { label: "Wed", value: 6540 },
    { label: "Thu", value: 6710 },
    { label: "Fri", value: 8240 },
    { label: "Sat", value: 7930 },
    { label: "Sun", value: 6800 },
  ] satisfies SeriesPoint[],
  recentOrders: [
    { id: "FF12351", restaurant: "Burger House", customer: "Usman T.", rider: null, total: 1430, status: "PENDING" },
    { id: "FF12349", restaurant: "Pizza Palace", customer: "Nida F.", rider: null, total: 1390, status: "READY_FOR_PICKUP" },
    { id: "FF12345", restaurant: "Burger House", customer: "Ayesha M.", rider: "Ahmed Khan", total: 780, status: "OUT_FOR_DELIVERY" },
    { id: "FF12344", restaurant: "Dum & Daig", customer: "Hamza L.", rider: "Saad Iqbal", total: 900, status: "DELIVERED" },
    { id: "FF12342", restaurant: "Asian Bites", customer: "Rabia Q.", rider: null, total: 990, status: "CANCELLED" },
  ] satisfies AdminOrder[],
  applications: [
    { id: "a1", kind: "Restaurant", name: "Saffron Kitchen", detail: "Pakistani, G-13", submitted: "Today" },
    { id: "a2", kind: "Rider", name: "Tariq Mahmood", detail: "Motorbike, Rawalpindi", submitted: "Today" },
    { id: "a3", kind: "Restaurant", name: "Noon Bakery", detail: "Desserts, F-11", submitted: "Yesterday" },
  ] satisfies Application[],
};
