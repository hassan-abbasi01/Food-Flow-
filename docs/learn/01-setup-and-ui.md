# Lesson 1: Setup and user interface

## What we built

Nine screens that look and feel like a real product. The data is sample data, so you can learn the **frontend** first, without a database.

A real-world comparison: we built the restaurant's dining room. The tables, menu cards and signs are ready. The kitchen (the backend) comes later.

## 1. How a web address becomes a page

Next.js uses folders as addresses.

| File | Address |
|---|---|
| `src/app/(customer)/page.tsx` | `/` |
| `src/app/(customer)/cart/page.tsx` | `/cart` |
| `src/app/(customer)/restaurants/[slug]/page.tsx` | `/restaurants/burger-house` |

- `(customer)` has round brackets, so it is not part of the address. It only groups pages that share a header, footer and cart.
- `[slug]` has square brackets, so it can be any value.

## 2. Server and client components

**Server components** run on the server and send finished HTML. This is the default. They are good for reading data.

**Client components** also run in the browser. They start with `"use client"`. Use one when you need clicks, typing or changing data.

The restaurant page uses both: `page.tsx` (server) loads the restaurant, and `restaurant-menu.tsx` (client) handles tabs and Add buttons.

## 3. Important code, line by line

From `src/app/(customer)/restaurants/[slug]/page.tsx`:

```tsx
export default async function RestaurantPage({ params }: Props) {
  const restaurant = await getRestaurant((await params).slug);
  if (!restaurant) notFound();
```

1. The function is `async` because reading data takes time.
2. `await params` gives the value from the address, for example `burger-house`. Then `getRestaurant` finds that restaurant.
3. If nothing is found, `notFound()` shows the 404 page.

From `src/lib/cart.ts`:

```ts
const subtotal = cart.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
```

`reduce` visits every line. `sum` starts at `0`, and each step adds price times quantity. With one burger (450) and one fries (250), the result is 700.

## 4. Where the data comes from

```
Page  ->  src/server/data/restaurants.ts  ->  src/mocks/restaurants.ts
```

Pages never read sample data directly. In Module 4 the middle file will ask PostgreSQL instead, and the pages will not change.

## 5. The map

- **Leaflet** draws the map. **OpenStreetMap** gives the map pictures, called tiles.
- The route is a list of points that follow real roads, saved in `src/mocks/demo-route.json`.
- `useDemoRider` moves the rider along those points every second. It is **not GPS**, so the screen says "Demo mode". It plays four times faster than real life so you can see it move.
- Estimated time = distance left ÷ speed. At 25 km/h, 5 km takes 12 minutes. We always call it an estimate, because traffic is unknown.

## 6. Why the browser cannot be trusted with prices

Anyone can open the browser tools and change a price. The totals you see now are only for display. In Module 6 the server will calculate the total again from the database.

## Practical task

Add a new item to Burger House.

1. Open `src/mocks/restaurants.ts` and find `menu("burger-house"`.
2. Copy the `French Fries` line. Paste it at the end of that list.
3. Change it to `"Loaded Fries"`, price `390`, with your own description.
4. Save, then open http://localhost:3000/restaurants/burger-house.
5. Add it to the cart and check that the total goes up by 390.
6. Run `npm test`. All tests should still pass.

**Think about it:** why did you not need to change `restaurant-menu.tsx`?
