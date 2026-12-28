"use client";

import { ArrowRight, Plus } from "lucide-react";
import { CartLines, CartTotals, EmptyCart } from "@/components/customer/cart-parts";
import { useCart } from "@/components/customer/cart-provider";
import { Button, ButtonLink } from "@/components/ui/button";

export default function CartPage() {
  const { cart, clear } = useCart();
  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
      <h1 className="text-4xl font-extrabold tracking-tight">Your cart</h1>
      {!cart.restaurant ? (
        <div className="mt-6 rounded-3xl bg-white p-6 shadow-card"><EmptyCart /></div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
          <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">{cart.restaurant.name}</h2>
              <Button variant="danger" size="sm" onClick={clear}>Clear all</Button>
            </div>
            <CartLines />
            <ButtonLink href={`/restaurants/${cart.restaurant.slug}`} variant="outline" className="mt-2"><Plus /> Add more items</ButtonLink>
          </section>
          <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
            <h2 className="mb-4 text-xl font-bold">Summary</h2>
            <CartTotals />
            <ButtonLink href="/checkout" size="lg" className="mt-5 w-full">Go to checkout <ArrowRight /></ButtonLink>
          </section>
        </div>
      )}
    </div>
  );
}
