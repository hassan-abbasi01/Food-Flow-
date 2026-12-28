import type { LatLng, TrackedOrder } from "@/lib/types";
import demoRoute from "./demo-route.json";

const route = demoRoute as LatLng[];

export const DEMO_ORDER_ID = "FF12345";

export const demoOrder: TrackedOrder = {
  id: DEMO_ORDER_ID,
  status: "OUT_FOR_DELIVERY",
  history: [
    { status: "PENDING", at: "6:45 PM" },
    { status: "ACCEPTED", at: "6:47 PM" },
    { status: "PREPARING", at: "6:50 PM" },
    { status: "READY_FOR_PICKUP", at: "7:02 PM" },
    { status: "PICKED_UP", at: "7:08 PM" },
    { status: "OUT_FOR_DELIVERY", at: "7:09 PM" },
  ],
  restaurant: { name: "Burger House", address: "Shop 14, F-7 Markaz, Islamabad", position: route[0] },
  customer: {
    name: "Ayesha Malik",
    address: "House 123, Street 10, G-9, Islamabad",
    note: "Please call when you reach the gate.",
    position: route[route.length - 1],
  },
  rider: { name: "Ahmed Khan", rating: 4.8, deliveries: 1240, vehicle: "70cc motorbike", plate: "ISB 4821" },
  lines: [
    { name: "Classic Burger", quantity: 1, unitPrice: 450 },
    { name: "French Fries", quantity: 1, unitPrice: 250 },
  ],
  deliveryFee: 80,
  paymentLabel: "Cash on delivery",
  route,
};
