# Module 3: Cart and checkout

**Status:** Done (28 December 2026)

## Goal

The cart survives a refresh, and checkout uses a complete address with a map pin.

## Screens

- `/cart`
- `/checkout`: address, note, payment choice, totals
- `/account`: saved addresses

## Data

- Cart and CartItem for signed-in customers
- Browser storage for visitors
- Address with latitude and longitude

## Server functions

- `quoteCart` returns current prices
- `saveCart` and `loadCart`
- `saveAddress` and `deleteAddress`

## Rules

- One cart holds food from one restaurant. The site asks before replacing it
- The same item with different options is a separate line
- The customer places the map pin, so no paid address search is needed
- Up to 10 saved addresses

## Security

- Browser storage is checked with Zod, because people can edit it
- The totals on screen come from the server
- People can only read and change their own addresses

## Acceptance checklist

- [x] A refresh keeps the cart
- [x] Damaged cart data is ignored
- [x] A wrong phone number or a missing pin shows a clear message

## Tests

- `tests/unit/cart.test.ts`
- `tests/e2e/features.spec.ts`: address form, second restaurant
- `tests/e2e/safety.spec.ts`: damaged cart

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).
