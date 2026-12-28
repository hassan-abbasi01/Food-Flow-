# Lesson 3: Cart and checkout

## What we built

A cart that survives a refresh, saved addresses with a map pin, and a checkout page.

**Real-world comparison:** a shopping basket that stays by the door with your name on it until you come back.

## 1. Two places for the cart

| Who | Where the cart is saved |
|---|---|
| Visitor | The browser's storage (`localStorage`) |
| Signed-in customer | The browser and the database |

A customer can start on one computer and finish on another.

## 2. Do not trust browser storage

From `src/components/customer/cart-store.ts`:

```ts
try {
  cart = schema.parse(JSON.parse(raw ?? ""));
} catch {
  // Damaged or missing data: start with an empty cart.
}
```

1. `JSON.parse` turns saved text back into data.
2. `schema.parse` (Zod) checks that the data has the right shape.
3. If either fails, the cart is empty instead of the page breaking.

## 3. One restaurant at a time

One rider goes to one kitchen, so a cart holds food from one restaurant. If you add food from another, the site asks before replacing the cart.

## 4. The map pin

Turning a written address into a map position normally needs a paid service. Here the customer taps the map, which is free and often more exact.

## Practical task

1. Add food to the cart.
2. Open the browser tools (F12), then Application, then Local Storage.
3. Find `foodflow-cart-v1` and change a `price` to `1`.
4. Refresh the page, then go to checkout. Which price do you see there?

**Think about it:** the checkout price comes from the server. What would happen to the business if it came from the browser?
