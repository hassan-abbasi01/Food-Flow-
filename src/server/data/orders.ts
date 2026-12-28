import "server-only";
import { demoOrder } from "@/mocks/orders";
import type { TrackedOrder } from "@/lib/types";

export async function getOrder(id: string): Promise<TrackedOrder | null> {
  return id === demoOrder.id ? demoOrder : null;
}

export async function getActiveDelivery(): Promise<TrackedOrder> {
  return demoOrder;
}
