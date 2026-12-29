"use client";

import { Plus, Star } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { lineKey } from "@/lib/cart";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";
import type { MenuItemView, RestaurantDetails } from "@/lib/types";
import { ItemOptions } from "./item-options";
import { CartPanel } from "./cart-parts";
import { useCart } from "./cart-provider";

const tabs = ["Menu", "Reviews", "About"] as const;

function ItemCard({ item, canOrder, onAdd }: { item: MenuItemView; canOrder: boolean; onAdd: () => void }) {
  return (
    <li className="group flex overflow-hidden rounded-md bg-white border border-line transition hover:shadow-lift sm:flex-col">
      <div className="relative w-32 shrink-0 overflow-hidden bg-ink sm:aspect-[4/3] sm:w-full">
        <Image src={item.image} alt="" fill sizes="(min-width: 768px) 280px, 128px" className={cn("object-cover transition duration-500 group-hover:scale-105", !item.available && "opacity-50 grayscale")} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4">
        <h3 className="leading-tight font-medium">{item.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{item.description}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="font-medium whitespace-nowrap">{formatMoney(item.price)}</span>
          {item.available ? (
            <Button size="sm" disabled={!canOrder} onClick={onAdd} aria-label={`Add ${item.name}`}>Add <Plus /></Button>
          ) : (
            <Badge>Sold out</Badge>
          )}
        </div>
      </div>
    </li>
  );
}

export function RestaurantMenu({ restaurant }: { restaurant: RestaurantDetails }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Menu");
  const [category, setCategory] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const { add, totals } = useCart();
  const categories = [...new Set(restaurant.menu.map((item) => item.category))];
  const items = restaurant.menu.filter((item) => !category || item.category === category);
  const { id, slug, name, deliveryFee } = restaurant;
  const [choosing, setChoosing] = useState<MenuItemView | null>(null);
  const addPlain = (item: MenuItemView) =>
    add({ id, slug, name, deliveryFee }, { key: lineKey(item.id, []), itemId: item.id, name: item.name, image: item.image, price: item.price, options: [], quantity: 1 });

  return (
    <div className="mx-auto grid max-w-page gap-8 px-4 pt-6 sm:px-8 lg:grid-cols-[1fr_21rem]">
      <div className="min-w-0">
        <div role="tablist" aria-label={`${name} information`} className="flex gap-6 border-b border-line">
          {tabs.map((label) => (
            <button
              key={label}
              type="button"
              role="tab"
              id={`tab-${label}`}
              aria-selected={tab === label}
              aria-controls="restaurant-panel"
              onClick={() => setTab(label)}
              className={cn("-mb-px border-b-3 py-3 font-medium transition", tab === label ? "border-ink text-ink" : "border-transparent text-ink-soft hover:text-ink")}
            >
              {label}
            </button>
          ))}
        </div>

        <div role="tabpanel" id="restaurant-panel" aria-labelledby={`tab-${tab}`} className="pt-5">
          {tab === "Menu" && (
            <>
              {!restaurant.isOpen && (
                <p className="mb-5 rounded-md border border-accent-yellow bg-white px-5 py-4 font-medium text-ink">{name} is not taking orders now. Hours: {restaurant.hours}.</p>
              )}
              <div role="group" aria-label="Menu categories" className="-mx-4 mb-5 flex gap-2 scrollbar-none overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
                {[null, ...categories].map((value) => (
                  <button
                    key={value ?? "all"}
                    type="button"
                    aria-pressed={category === value}
                    onClick={() => setCategory(value)}
                    className={cn("h-10 shrink-0 rounded-sm border px-4 text-sm font-medium transition", category === value ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink")}
                  >
                    {value ?? "All items"}
                  </button>
                ))}
              </div>
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <ItemCard key={item.id} item={item} canOrder={restaurant.isOpen} onAdd={() => (item.optionGroups.length ? setChoosing(item) : addPlain(item))} />
                ))}
              </ul>
            </>
          )}

          {tab === "Reviews" && restaurant.reviews.length === 0 && <p className="py-8 text-ink-soft">No reviews yet. Order and be the first.</p>}
          {tab === "Reviews" && (
            <ul className="space-y-4">
              {restaurant.reviews.map((review) => (
                <li key={review.id} className="rounded-md bg-white p-5 border border-line">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{review.author}</p>
                    <span className="flex items-center gap-1 text-sm font-medium"><Star className="size-4 fill-accent-yellow text-accent-yellow" aria-hidden="true" />{review.rating} of 5</span>
                  </div>
                  {review.text && <p className="mt-2">{review.text}</p>}
                  <p className="mt-2 text-sm text-ink-soft">{review.when}</p>
                </li>
              ))}
            </ul>
          )}

          {tab === "About" && (
            <div className="rounded-md bg-white p-6 border border-line">
              <p className="max-w-prose">{restaurant.about}</p>
              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                <div><dt className="text-sm text-ink-soft">Opening hours</dt><dd className="font-medium">{restaurant.hours}</dd></div>
                <div><dt className="text-sm text-ink-soft">Address</dt><dd className="font-medium">{restaurant.address}</dd></div>
              </dl>
            </div>
          )}
        </div>
      </div>

      <aside aria-label="Your cart" className="hidden lg:block">
        <div className="sticky top-22 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-md bg-white p-5 border border-line">
          <h2 className="mb-1 text-xl font-medium">Your cart</h2>
          <CartPanel />
        </div>
      </aside>

      {totals.itemCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white p-3 lg:hidden">
          <Button size="lg" className="w-full" onClick={() => setCartOpen(true)}>
            <span className="mr-auto">View cart ({totals.itemCount})</span>
            <span>{formatMoney(totals.total)}</span>
          </Button>
        </div>
      )}
      <Dialog open={cartOpen} onClose={() => setCartOpen(false)} title="Your cart" sheet><CartPanel /></Dialog>
      {choosing && (
        <ItemOptions
          item={choosing}
          onClose={() => setChoosing(null)}
          onAdd={(line) => {
            add({ id, slug, name, deliveryFee }, line);
            setChoosing(null);
          }}
        />
      )}
    </div>
  );
}
