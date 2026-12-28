"use client";

import { ArrowRight, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { Button, ButtonLink } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { formatMoney } from "@/lib/money";
import { useCart } from "./cart-provider";

export function CartLines() {
  const { cart, setQuantity } = useCart();
  return (
    <ul className="divide-y divide-line">
      {cart.lines.map((line) => (
        <li key={line.key} className="flex items-center gap-3 py-4 first:pt-0">
          <Image src={line.image} alt="" width={64} height={64} className="size-16 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <p className="leading-tight font-semibold">{line.name}</p>
            {line.options.length > 0 && <p className="mt-0.5 text-xs text-ink-soft">{line.options.map((o) => o.name).join(", ")}</p>}
            <p className="mt-1 text-sm text-ink-soft">{formatMoney(line.price)}</p>
          </div>
          <QuantityStepper name={line.name} quantity={line.quantity} onChange={(quantity) => setQuantity(line.key, quantity)} />
        </li>
      ))}
    </ul>
  );
}

export function CartTotals() {
  const { totals } = useCart();
  return (
    <dl className="space-y-2 border-t border-line pt-4 text-sm">
      <div className="flex justify-between"><dt className="text-ink-soft">Subtotal</dt><dd>{formatMoney(totals.subtotal)}</dd></div>
      <div className="flex justify-between"><dt className="text-ink-soft">Delivery fee</dt><dd>{totals.deliveryFee === 0 ? "Free" : formatMoney(totals.deliveryFee)}</dd></div>
      <div className="flex justify-between pt-2 text-lg font-bold"><dt>Total</dt><dd>{formatMoney(totals.total)}</dd></div>
    </dl>
  );
}

export function EmptyCart() {
  return (
    <div className="py-8 text-center">
      <ShoppingBag className="mx-auto size-10 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
      <p className="mt-4 text-lg font-bold">Your cart is empty</p>
      <p className="mt-1 text-sm text-ink-soft">Add something tasty to get started.</p>
      <ButtonLink href="/restaurants" variant="outline" className="mt-5">Browse restaurants</ButtonLink>
    </div>
  );
}

/** The cart beside the menu on desktop, and inside the bottom sheet on phones. */
export function CartPanel() {
  const { cart, clear } = useCart();
  if (cart.lines.length === 0) return <EmptyCart />;
  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-ink-soft">From {cart.restaurant?.name}</p>
        <Button variant="danger" size="sm" onClick={clear}>Clear all</Button>
      </div>
      <CartLines />
      <CartTotals />
      <ButtonLink href="/checkout" size="lg" className="mt-5 w-full">Go to checkout <ArrowRight /></ButtonLink>
    </>
  );
}
