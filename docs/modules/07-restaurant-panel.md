# Module 7: Restaurant panel

**Status:** Done (updated 29 December 2026)

## In simple words

The restaurant's own screen. The owner accepts or rejects orders, cooks, and edits the menu.

## Goal

Owners run their menu and kitchen.

## Technology

| Technology | Why it is used here |
|---|---|
| Server Components | Read the orders on the server |
| Polling | The board asks for news every 8 seconds, so new orders appear without a refresh |
| SVG | Draws the sales chart without an extra library |

## How it works

1. A new order appears under **New orders**
2. **Accept** sends the customer an email. **Reject** asks for a reason
3. **Start preparing**, then **Mark ready**
4. Mark ready starts the search for a rider
5. The owner can change the password in **Settings**

## Screens

- `/owner`: kitchen board
- `/owner/orders`, `/owner/menu`, `/owner/analytics`, `/owner/settings`

## Data

- RestaurantStaff links a person to a restaurant

## Server functions

- `advanceOrder`, `rejectOrder`
- `saveMenuItem`, `updateMenuItem`, `saveRestaurantSettings`

## Rules

- Rejecting an order needs a reason
- Removed items are hidden, not deleted, because old orders point to them
- The kitchen board refreshes every 8 seconds

## Security

| Danger | Protection |
|---|---|
| Changing another restaurant's order or menu | The restaurant is found from the signed-in person, never from the request |
| Seeing private customer data | The kitchen gets the name and food, but not the phone or address |
| Losing old orders when an item is removed | Items are hidden, not deleted |

Also:

- Every function finds the restaurant from the signed-in person, never from the request

## Acceptance checklist

- [x] An owner cannot change another restaurant's order
- [x] A sold-out item cannot be ordered
- [x] New orders appear without a refresh
- [ ] An automatic test compares the analytics with the order table

## Tests

- `tests/integration/orders.test.ts`
- `tests/e2e/features.spec.ts`: new item and sold out
- `tests/e2e/order.spec.ts`

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).

## Known limits

- Photos are chosen from a built-in library. There is no upload
- One restaurant per owner account
