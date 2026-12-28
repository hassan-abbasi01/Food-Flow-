"use client";

import { createContext, useContext, useReducer, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { cartReducer, cartTotals, isFromOtherRestaurant, type Cart, type CartRestaurant } from "@/lib/cart";
import type { MenuItem } from "@/lib/types";

type CartContextValue = {
  cart: Cart;
  totals: ReturnType<typeof cartTotals>;
  add: (restaurant: CartRestaurant, item: MenuItem) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

/** Module 1 starts with two sample items. Module 3 will save the cart between visits. */
const sampleCart: Cart = {
  restaurant: { slug: "burger-house", name: "Burger House", deliveryFee: 80 },
  lines: [
    { id: "burger-house-1", name: "Classic Burger", price: 450, image: "/images/burger-classic.jpg", quantity: 1 },
    { id: "burger-house-4", name: "French Fries", price: 250, image: "/images/fries.jpg", quantity: 1 },
  ],
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, sampleCart);
  const [pending, setPending] = useState<{ restaurant: CartRestaurant; item: MenuItem } | null>(null);
  const toast = useToast();

  const value: CartContextValue = {
    cart,
    totals: cartTotals(cart),
    add(restaurant, item) {
      if (isFromOtherRestaurant(cart, restaurant.slug)) {
        setPending({ restaurant, item });
        return;
      }
      dispatch({ type: "add", restaurant, item });
      toast(`${item.name} added to your cart`);
    },
    setQuantity: (id, quantity) => dispatch({ type: "setQuantity", id, quantity }),
    clear: () => dispatch({ type: "clear" }),
  };

  return (
    <CartContext value={value}>
      {children}
      <Dialog open={pending !== null} onClose={() => setPending(null)} title="Start a new cart?">
        <p className="text-ink-soft">
          Your cart has food from {cart.restaurant?.name}. One order can only come from one restaurant.
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="outline" onClick={() => setPending(null)}>Keep my cart</Button>
          <Button
            onClick={() => {
              if (pending) dispatch({ type: "replace", ...pending });
              setPending(null);
            }}
          >
            Start new cart
          </Button>
        </div>
      </Dialog>
    </CartContext>
  );
}
