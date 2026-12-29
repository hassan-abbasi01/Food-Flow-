# Module 3: Cart and checkout

**Status:** Done (updated 29 December 2026)

## In simple words

The customer collects food in a cart, then chooses an address and confirms the order.

## Goal

The cart survives a refresh, and checkout uses a complete address with a map pin.

## Technology

| Technology | Why it is used here |
|---|---|
| React context and localStorage | Keep a visitor's cart after a refresh |
| PostgreSQL | Keeps the cart of a signed-in customer |
| Zod | Checks the cart, the address and the phone number |
| Leaflet | Lets the customer place a pin on the map |

## How it works

1. Food is added to the cart in the browser
2. At checkout, the server is asked for the real prices (`quoteCart`)
3. The customer chooses an address in the restaurant's city and presses Place order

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
- The address must be in the restaurant's city
- Up to 10 saved addresses

## Security

| Danger | Protection |
|---|---|
| A price or total is changed in the browser | The server calculates it again. A different total is refused |
| Someone uses another person's address | The address must belong to the signed-in customer |
| Damaged or edited cart data | Zod checks it, and bad data is thrown away |
| An address in the other city | Refused on the server, not only on the screen |

Also:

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
