"use client";

import { ArrowLeft, ArrowRight, Banknote, CreditCard, Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CartTotals, EmptyCart } from "@/components/customer/cart-parts";
import { useCart } from "@/components/customer/cart-provider";
import { DemoBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ComingSoonButton } from "@/components/ui/toast";
import { formatMoney } from "@/lib/money";

const methods = [
  { id: "cod", icon: Banknote, title: "Cash on delivery", text: "Pay the rider when your food arrives" },
  { id: "online", icon: CreditCard, title: "Online payment", text: "Card or mobile wallet. Not available yet" },
] as const;

export default function CheckoutPage() {
  const { cart } = useCart();
  const router = useRouter();
  const [method, setMethod] = useState<(typeof methods)[number]["id"]>("cod");
  const card = "rounded-3xl bg-white p-5 shadow-card sm:p-6";

  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
      <Link href="/cart" className="inline-flex items-center gap-2 py-2 text-sm font-semibold text-ink-soft hover:text-ink"><ArrowLeft className="size-4" /> Back to cart</Link>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight">Checkout</h1>
      {cart.lines.length === 0 ? (
        <div className={`mt-6 ${card}`}><EmptyCart /></div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-6">
            <section className={card}>
              <h2 className="text-xl font-bold">Delivery address</h2>
              <div className="mt-4 flex items-start gap-4">
                <Home className="mt-0.5 size-6 shrink-0 text-brand-600" aria-hidden="true" />
                <div className="flex-1">
                  <p className="font-semibold">Home</p>
                  <p className="text-ink-soft">House 123, Street 10, G-9, Islamabad</p>
                </div>
                <ComingSoonButton variant="danger" size="sm" feature="Changing your address" module={3}>Change</ComingSoonButton>
              </div>
              <label className="mt-5 block text-sm font-semibold">
                Note for the rider (optional)
                <textarea name="note" rows={2} maxLength={200} placeholder="Gate colour, landmark or floor" className="mt-2 w-full rounded-xl border border-line px-4 py-3 font-normal" />
              </label>
            </section>

            <fieldset className={card}>
              <legend className="float-left mb-4 w-full font-display text-xl font-bold">Payment method</legend>
              <div className="clear-both space-y-3">
                {methods.map(({ id, icon: Icon, title, text }) => (
                  <label key={id} className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-line p-4 transition has-checked:border-brand-600 has-checked:bg-brand-50">
                    <input type="radio" name="payment" value={id} checked={method === id} onChange={() => setMethod(id)} className="size-5 accent-brand-600" />
                    <Icon className="size-6 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span><span className="block font-semibold">{title}</span><span className="text-sm text-ink-soft">{text}</span></span>
                  </label>
                ))}
              </div>
              {method === "online" && (
                <p role="status" className="mt-4 rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
                  No payment provider is connected, so online payment cannot be used. Choose cash on delivery to continue.
                </p>
              )}
            </fieldset>
          </div>

          <section className={`${card} lg:sticky lg:top-22`}>
            <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Order summary</h2><DemoBadge /></div>
            <ul className="mb-4 space-y-2 text-sm">
              {cart.lines.map((line) => (
                <li key={line.id} className="flex justify-between gap-3"><span>{line.quantity} × {line.name}</span><span>{formatMoney(line.price * line.quantity)}</span></li>
              ))}
            </ul>
            <CartTotals />
            <Button size="lg" className="mt-5 w-full" disabled={method === "online"} onClick={() => router.push("/orders/FF12345")}>
              Continue to sample order <ArrowRight />
            </Button>
            <p className="mt-3 text-center text-xs text-ink-soft">No real order is placed. Ordering arrives in Module 6.</p>
          </section>
        </div>
      )}
    </div>
  );
}
