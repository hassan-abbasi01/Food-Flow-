import { describe, expect, it } from "vitest";
import { cartReducer, cartTotals, emptyCart, lineKey, MAX_QUANTITY, toRequest, type Cart, type CartLine } from "@/lib/cart";

const house = { id: "r1", slug: "house", name: "House", deliveryFee: 80 };
const palace = { id: "r2", slug: "palace", name: "Palace", deliveryFee: 0 };
const line = (itemId: string, price: number, optionIds: string[] = []): CartLine => ({ key: lineKey(itemId, optionIds), itemId, name: itemId, image: "/images/pizza.jpg", price, options: optionIds.map((id) => ({ id, name: id })), quantity: 1 });
const add = (cart: Cart, l: CartLine, restaurant = house) => cartReducer(cart, { type: "add", restaurant, line: l });

describe("cart", () => {
  it("joins the same item, and separates different options", () => {
    const cart = add(add(add(emptyCart, line("a", 450)), line("a", 450)), line("a", 510, ["cheese"]));
    expect(cart.lines.map((l) => l.quantity)).toEqual([2, 1]);
    expect(lineKey("a", ["x", "y"])).toBe(lineKey("a", ["y", "x"]));
  });
  it("calculates totals and sends no prices to the server", () => {
    const cart = add(add(emptyCart, line("a", 450)), line("b", 520, ["o"]));
    expect(cartTotals(cart)).toEqual({ subtotal: 970, itemCount: 2, deliveryFee: 80, total: 1050 });
    expect(toRequest(cart)[1]).toEqual({ itemId: "b", quantity: 1, optionIds: ["o"] });
  });
  it("refuses a second restaurant until the cart is replaced", () => {
    const cart = add(emptyCart, line("a", 450));
    expect(add(cart, line("p", 1), palace)).toBe(cart);
    expect(cartReducer(cart, { type: "replace", restaurant: palace, line: line("p", 1) }).restaurant?.id).toBe("r2");
  });
  it("limits quantity, removes at zero and charges nothing when empty", () => {
    const cart = add(emptyCart, line("a", 450));
    expect(cartReducer(cart, { type: "setQuantity", key: "a", quantity: 999 }).lines[0].quantity).toBe(MAX_QUANTITY);
    const empty = cartReducer(cart, { type: "setQuantity", key: "a", quantity: 0 });
    expect(empty).toEqual(emptyCart);
    expect(cartTotals(empty).total).toBe(0);
  });
});
