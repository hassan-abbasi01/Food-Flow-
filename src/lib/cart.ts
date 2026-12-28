import type { MenuItem } from "./types";

export type CartRestaurant = { slug: string; name: string; deliveryFee: number };
export type CartLine = Pick<MenuItem, "id" | "name" | "price" | "image"> & { quantity: number };
export type Cart = { restaurant: CartRestaurant | null; lines: CartLine[] };

export type CartAction =
  | { type: "add"; restaurant: CartRestaurant; item: MenuItem }
  | { type: "replace"; restaurant: CartRestaurant; item: MenuItem }
  | { type: "setQuantity"; id: string; quantity: number }
  | { type: "clear" };

export const MAX_QUANTITY = 20;
export const emptyCart: Cart = { restaurant: null, lines: [] };

/** One cart can only hold food from one restaurant. */
export function isFromOtherRestaurant(cart: Cart, slug: string): boolean {
  return cart.restaurant !== null && cart.restaurant.slug !== slug;
}

/** Takes the old cart and an action, and returns a new cart. It never edits the old one. */
export function cartReducer(cart: Cart, action: CartAction): Cart {
  switch (action.type) {
    case "clear":
      return emptyCart;

    case "replace":
      return cartReducer(emptyCart, { ...action, type: "add" });

    case "add": {
      if (isFromOtherRestaurant(cart, action.restaurant.slug)) return cart;
      const existing = cart.lines.find((line) => line.id === action.item.id);
      if (existing) {
        return cartReducer(cart, {
          type: "setQuantity",
          id: existing.id,
          quantity: existing.quantity + 1,
        });
      }
      const { id, name, price, image } = action.item;
      return {
        restaurant: action.restaurant,
        lines: [...cart.lines, { id, name, price, image, quantity: 1 }],
      };
    }

    case "setQuantity": {
      const quantity = Math.min(action.quantity, MAX_QUANTITY);
      const lines = cart.lines
        .map((line) => (line.id === action.id ? { ...line, quantity } : line))
        .filter((line) => line.quantity > 0);
      return lines.length ? { ...cart, lines } : emptyCart;
    }
  }
}

/**
 * Totals for display only. From Module 6 the server calculates the real total,
 * because anything in the browser can be changed by the user.
 */
export function cartTotals(cart: Cart) {
  const subtotal = cart.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const itemCount = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  const deliveryFee = cart.restaurant?.deliveryFee ?? 0;
  return { subtotal, itemCount, deliveryFee, total: subtotal + deliveryFee };
}
