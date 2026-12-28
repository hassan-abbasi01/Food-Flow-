import { describe, expect, it } from "vitest";
import { cartReducer, cartTotals, emptyCart, MAX_QUANTITY, type Cart } from "@/lib/cart";
import { restaurants } from "@/mocks/restaurants";

const [house, palace] = restaurants;
const [burger, cheese] = house.menu;
const add = (cart: Cart, restaurant = house, item = burger) => cartReducer(cart, { type: "add", restaurant, item });

describe("cart", () => {
  it("adds the same item as one line with a higher quantity", () => {
    const cart = add(add(emptyCart));
    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0].quantity).toBe(2);
  });

  it("calculates subtotal, delivery fee and total", () => {
    const cart = add(add(add(emptyCart)), house, cheese);
    expect(cartTotals(cart)).toEqual({ subtotal: 1420, itemCount: 3, deliveryFee: 80, total: 1500 });
  });

  it("refuses food from a second restaurant until the cart is replaced", () => {
    const cart = add(emptyCart);
    expect(add(cart, palace, palace.menu[0])).toBe(cart);
    const replaced = cartReducer(cart, { type: "replace", restaurant: palace, item: palace.menu[0] });
    expect(replaced.restaurant?.slug).toBe("pizza-palace");
    expect(replaced.lines).toHaveLength(1);
  });

  it("removes a line at zero and charges no delivery fee for an empty cart", () => {
    const cart = cartReducer(add(emptyCart), { type: "setQuantity", id: burger.id, quantity: 0 });
    expect(cart).toEqual(emptyCart);
    expect(cartTotals(cart).total).toBe(0);
  });

  it("limits the quantity", () => {
    const cart = cartReducer(add(emptyCart), { type: "setQuantity", id: burger.id, quantity: 999 });
    expect(cart.lines[0].quantity).toBe(MAX_QUANTITY);
  });
});
