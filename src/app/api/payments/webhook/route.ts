import { getPaymentProvider } from "@/server/services/payments";

/**
 * A payment company calls this address to say that a payment succeeded.
 * No provider is connected yet, so every call is refused. When one is added, use the result of
 * provider.verifyWebhook, never the raw request, and update only payments still ONLINE_PENDING.
 */
export async function POST() {
  if (!getPaymentProvider()) return Response.json({ error: "Online payment is not enabled" }, { status: 503 });
  return Response.json({ error: "Webhook handling is not implemented for this provider" }, { status: 501 });
}
