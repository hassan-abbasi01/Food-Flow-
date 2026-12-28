export type CartRestaurant = { id: string; slug: string; name: string; deliveryFee: number };
export type CartLine = {
  /** Item id plus its options. The same burger with and without cheese is two lines. */
  key: string;
  itemId: string;
  name: string;
  image: string;
  /** Price of one, with its options */
  price: number;
  options: { id: string; name: string }[];
  quantity: number;
};
export type Cart = { restaurant: CartRestaurant | null; lines: CartLine[] };

export type CartAction =
  | { type: "add" | "replace"; restaurant: CartRestaurant; line: CartLine }
  | { type: "setQuantity"; key: string; quantity: number }
  | { type: "load"; cart: Cart }
  | { type: "clear" };

export const MAX_QUANTITY = 20;
export const emptyCart: Cart = { restaurant: null, lines: [] };

export const lineKey = (itemId: string, optionIds: string[]) => [itemId, ...[...optionIds].sort()].join(":");

/** One cart can only hold food from one restaurant. */
export function isFromOtherRestaurant(cart: Cart, restaurantId: string): boolean {
  return cart.restaurant !== null && cart.restaurant.id !== restaurantId;
}

/** Takes the old cart and an action, and returns a new cart. It never edits the old one. */
export function cartReducer(cart: Cart, action: CartAction): Cart {
  switch (action.type) {
    case "clear":
      return emptyCart;

    case "load":
      return action.cart;

    case "replace":
      return { restaurant: action.restaurant, lines: [action.line] };

    case "add": {
      if (isFromOtherRestaurant(cart, action.restaurant.id)) return cart;
      const { line } = action;
      const existing = cart.lines.find((l) => l.key === line.key);
      if (!existing) return { restaurant: action.restaurant, lines: [...cart.lines, line] };
      const quantity = Math.min(existing.quantity + line.quantity, MAX_QUANTITY);
      return { restaurant: action.restaurant, lines: cart.lines.map((l) => (l.key === line.key ? { ...line, quantity } : l)) };
    }

    case "setQuantity": {
      const quantity = Math.min(action.quantity, MAX_QUANTITY);
      const lines = cart.lines
        .map((line) => (line.key === action.key ? { ...line, quantity } : line))
        .filter((line) => line.quantity > 0);
      return lines.length ? { ...cart, lines } : emptyCart;
    }
  }
}

/** Totals for display only. The server calculates the real total when an order is placed. */
export function cartTotals(cart: Cart) {
  const subtotal = cart.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const itemCount = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  const deliveryFee = cart.restaurant?.deliveryFee ?? 0;
  return { subtotal, itemCount, deliveryFee, total: subtotal + deliveryFee };
}

/** What we send to the server: ids and quantities, never prices. */
export const toRequest = (cart: Cart) =>
  cart.lines.map(({ itemId, quantity, options }) => ({ itemId, quantity, optionIds: options.map((o) => o.id) }));
