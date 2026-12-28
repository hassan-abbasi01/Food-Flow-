# Module 9: Dispatch

**Status:** Done (28 December 2026)

## Goal

Offer each ready order to a suitable rider, and never to two at once.

## Screens

- Request with a countdown on `/rider`
- Rider state on `/owner` and `/admin/orders`

## Data

- Assignment: OFFERED, ACCEPTED, REJECTED, EXPIRED, CANCELLED, COMPLETED

## Server functions

- `runDispatch` in `src/server/services/dispatch.ts`
- `assignRider` for admins

## Rules

- A suitable rider is approved, online, free and seen in the last 2 minutes
- The nearest rider is asked first. Riders without a known position are asked last
- A request expires after 45 seconds. Admins can change this
- A rider who rejected an order is not asked again for it

## Security

- The database decides who won the order, not the screen

## Acceptance checklist

- [x] Two riders at the same moment: exactly one gets the order
- [x] A rejected or expired request moves to the next rider
- [x] An admin sees orders that wait for a rider

## Tests

- `tests/integration/delivery.test.ts`: nearest rider, expiry, many runs together, two riders at once

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).

## Known limits

- Dispatch runs when a rider, restaurant order or admin page refreshes, because Vercel has no program that runs all the time
