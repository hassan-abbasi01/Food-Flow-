"use client";

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { cartReducer, cartTotals, emptyCart, isFromOtherRestaurant, toRequest, type Cart, type CartAction, type CartLine, type CartRestaurant } from "@/lib/cart";
import { saveCart } from "@/server/actions";
import { readCart, subscribeCart, writeCart } from "./cart-store";

type CartContextValue = {
  cart: Cart;
  totals: ReturnType<typeof cartTotals>;
  add: (restaurant: CartRestaurant, line: CartLine) => void;
  setQuantity: (key: string, quantity: number) => void;
  load: (cart: Cart) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

const change = (action: CartAction) => writeCart(cartReducer(readCart(), action));

export function CartProvider({ children, customerId, savedCart }: { children: ReactNode; customerId: string | null; savedCart: Cart | null }) {
  const cart = useSyncExternalStore(subscribeCart, readCart, () => emptyCart);
  const [pending, setPending] = useState<{ restaurant: CartRestaurant; line: CartLine } | null>(null);
  const toast = useToast();
  const lastSaved = useRef<{ customer: string | null; cart: Cart | null }>({ customer: null, cart: null });

  // Signed-in customers also keep the cart in the database, so it follows them to another device.
  useEffect(() => {
    if (!customerId) return;
    if (lastSaved.current.customer !== customerId) {
      lastSaved.current = { customer: customerId, cart: null };
      if (readCart().lines.length === 0) {
        lastSaved.current.cart = readCart();
        if (savedCart) change({ type: "load", cart: savedCart });
        return;
      }
    }
    if (lastSaved.current.cart === cart) return;
    const timer = setTimeout(() => {
      lastSaved.current.cart = cart;
      void saveCart(cart.restaurant?.id ?? null, toRequest(cart));
    }, 600);
    return () => clearTimeout(timer);
  }, [cart, customerId, savedCart]);

  const value: CartContextValue = {
    cart,
    totals: cartTotals(cart),
    add(restaurant, line) {
      if (isFromOtherRestaurant(cart, restaurant.id)) return setPending({ restaurant, line });
      change({ type: "add", restaurant, line });
      toast(`${line.name} added to your cart`);
    },
    setQuantity: (key, quantity) => change({ type: "setQuantity", key, quantity }),
    load: (next) => change({ type: "load", cart: next }),
    clear: () => change({ type: "clear" }),
  };

  return (
    <CartContext value={value}>
      {children}
      <Dialog open={pending !== null} onClose={() => setPending(null)} title="Start a new cart?">
        <p className="text-ink-soft">Your cart has food from {cart.restaurant?.name}. One order can only come from one restaurant.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="outline" onClick={() => setPending(null)}>Keep my cart</Button>
          <Button onClick={() => { if (pending) change({ type: "replace", ...pending }); setPending(null); }}>Start new cart</Button>
        </div>
      </Dialog>
    </CartContext>
  );
}
