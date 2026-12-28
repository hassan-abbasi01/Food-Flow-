import { z } from "zod";
import { emptyCart, MAX_QUANTITY, type Cart } from "@/lib/cart";

/** The cart lives in the browser's storage, so it survives a refresh and works before sign-in. */
const KEY = "foodflow-cart-v1";

// People can edit browser storage, so what we read back is checked.
const schema = z.object({
  restaurant: z.object({ id: z.string(), slug: z.string(), name: z.string(), deliveryFee: z.number().int().min(0) }).nullable(),
  lines: z.array(
    z.object({
      key: z.string(), itemId: z.string(), name: z.string(), image: z.string().startsWith("/images/"), price: z.number().int().min(0),
      options: z.array(z.object({ id: z.string(), name: z.string() })), quantity: z.number().int().min(1).max(MAX_QUANTITY),
    }),
  ).max(50),
});

let cached: { raw: string | null; cart: Cart } = { raw: null, cart: emptyCart };
const listeners = new Set<() => void>();

export function readCart(): Cart {
  const raw = localStorage.getItem(KEY);
  if (raw !== cached.raw) {
    let cart = emptyCart;
    try {
      cart = schema.parse(JSON.parse(raw ?? ""));
      if (!cart.restaurant || !cart.lines.length) cart = emptyCart;
    } catch {
      // Damaged or missing data: start with an empty cart.
    }
    cached = { raw, cart };
  }
  return cached.cart;
}

export function writeCart(cart: Cart) {
  localStorage.setItem(KEY, JSON.stringify(cart));
  listeners.forEach((listener) => listener());
}

export function subscribeCart(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // another tab changed the cart
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
