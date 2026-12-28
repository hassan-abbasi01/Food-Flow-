# Lesson 1: Setup and user interface

## What we built

The look and feel of the site: colours, buttons, cards and the main screens. The **frontend** is the part people see and touch.

A real-world comparison: this is the restaurant's dining room, with its tables, menu cards and signs. The kitchen (the backend) comes in later lessons.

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
Page  ->  src/server/data/restaurants.ts  ->  PostgreSQL
```

Pages do not talk to the database directly. One file asks for restaurants, and every page uses it.

## 5. The map

- **Leaflet** draws the map. **OpenStreetMap** gives the map pictures, called tiles.
- `delivery-map.tsx` loads the map only in the browser, because Leaflet needs a real screen to draw on.

## Practical task

Change the brand colour.

1. Open `src/app/globals.css` and find the colours that start with `--color-brand-`.
2. Change `--color-brand-600` to another colour, for example `#0f766e`.
3. Save and look at http://localhost:3000. The main buttons change.
4. Change it back.

**Think about it:** why is it better to keep the colour in one place than to write it in every button?
