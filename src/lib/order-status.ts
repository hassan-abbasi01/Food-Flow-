import type { OrderStatus } from "./types";

export const statusLabel: Record<OrderStatus, string> = {
  PENDING: "Placed",
  ACCEPTED: "Confirmed",
  PREPARING: "Preparing",
  READY_FOR_PICKUP: "Ready",
  PICKED_UP: "Picked up",
  OUT_FOR_DELIVERY: "On the way",
  DELIVERED: "Delivered",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
  DELIVERY_FAILED: "Delivery failed",
};

/** The normal path of an order, in order. */
export const orderSteps: OrderStatus[] = [
  "PENDING",
  "ACCEPTED",
  "PREPARING",
  "READY_FOR_PICKUP",
  "PICKED_UP",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export function statusTone(status: OrderStatus): "good" | "warn" | "bad" | "neutral" {
  if (status === "DELIVERED") return "good";
  if (["REJECTED", "CANCELLED", "DELIVERY_FAILED"].includes(status)) return "bad";
  if (status === "PENDING") return "neutral";
  return "warn";
}
