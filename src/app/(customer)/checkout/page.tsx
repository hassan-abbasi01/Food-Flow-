import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/customer/checkout-form";
import { listAddresses } from "@/server/services/account";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requirePageRole("/checkout", "CUSTOMER");
  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
      <Link href="/cart" className="inline-flex items-center gap-2 py-2 text-sm font-semibold text-ink-soft hover:text-ink"><ArrowLeft className="size-4" /> Back to cart</Link>
      <h1 className="mt-2 mb-6 text-4xl font-extrabold tracking-tight">Checkout</h1>
      <CheckoutForm addresses={await listAddresses(user)} />
    </div>
  );
}
