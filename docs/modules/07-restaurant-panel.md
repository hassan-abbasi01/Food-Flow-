# Module 7: Restaurant panel

**Status:** Done (28 December 2026)

## Goal

Owners run their menu and kitchen.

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
