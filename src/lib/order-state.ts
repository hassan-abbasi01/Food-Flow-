import type { OrderStatus } from "./types";

export type OrderActor = "CUSTOMER" | "RESTAURANT_OWNER" | "RIDER" | "ADMIN";

/** The only allowed status changes, and who may make each one. */
const transitions: Record<OrderStatus, Partial<Record<OrderStatus, OrderActor[]>>> = {
  PENDING: { ACCEPTED: ["RESTAURANT_OWNER"], REJECTED: ["RESTAURANT_OWNER"], CANCELLED: ["CUSTOMER", "ADMIN"] },
  ACCEPTED: { PREPARING: ["RESTAURANT_OWNER"], CANCELLED: ["ADMIN"] },
  PREPARING: { READY_FOR_PICKUP: ["RESTAURANT_OWNER"], CANCELLED: ["ADMIN"] },
  READY_FOR_PICKUP: { PICKED_UP: ["RIDER"], CANCELLED: ["ADMIN"] },
  PICKED_UP: { OUT_FOR_DELIVERY: ["RIDER"], DELIVERY_FAILED: ["RIDER", "ADMIN"] },
  OUT_FOR_DELIVERY: { DELIVERED: ["RIDER"], DELIVERY_FAILED: ["RIDER", "ADMIN"] },
  DELIVERED: {},
  REJECTED: {},
  CANCELLED: {},
  DELIVERY_FAILED: {},
};

export function canChange(from: OrderStatus, to: OrderStatus, actor: OrderActor): boolean {
  return transitions[from][to]?.includes(actor) ?? false;
}

export function isFinished(status: OrderStatus): boolean {
  return Object.keys(transitions[status]).length === 0;
}

export const activeStatuses = (Object.keys(transitions) as OrderStatus[]).filter((s) => !isFinished(s));
