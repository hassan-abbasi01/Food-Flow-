import "server-only";
import type { OrderStatus } from "@/lib/types";
import type { Tx } from "../db";

/**
 * What a real online payment company must provide. To add one, write an object with
 * these functions and return it from getPaymentProvider. Card details never reach our server:
 * the customer pays on the provider's own page.
 */
export interface PaymentProvider {
  name: string;
  /** Returns the address of the provider's payment page. */
  createCheckout(input: { orderId: string; amount: number; returnUrl: string }): Promise<{ url: string; reference: string }>;
  /** Must check the signature and throw if it is wrong. */
  verifyWebhook(rawBody: string, headers: Headers): Promise<{ reference: string; status: "PAID" | "FAILED" }>;
}

/** No provider is connected, so online payment stays switched off everywhere. */
export function getPaymentProvider(): PaymentProvider | null {
  return null;
}

/** Keeps the payment in step with the order. Runs inside the order's transaction. */
export async function syncPayment(tx: Tx, orderId: string, orderStatus: OrderStatus) {
  if (orderStatus === "DELIVERED") {
    await tx.payment.updateMany({ where: { orderId, status: "COD_PENDING" }, data: { status: "COLLECTED", collectedAt: new Date() } });
  }
  if (orderStatus === "REJECTED" || orderStatus === "CANCELLED" || orderStatus === "DELIVERY_FAILED") {
    const failed = orderStatus === "DELIVERY_FAILED" ? "FAILED" : "CANCELLED";
    await tx.payment.updateMany({ where: { orderId, status: { in: ["COD_PENDING", "ONLINE_PENDING"] } }, data: { status: failed } });
    await tx.payment.updateMany({ where: { orderId, status: "PAID" }, data: { status: "REFUND_PENDING" } });
  }
}
