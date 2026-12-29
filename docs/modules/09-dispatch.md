# Module 9: Dispatch

**Status:** Done (updated 29 December 2026)

## In simple words

The part that chooses a rider when food is ready.

## Goal

Offer each ready order to a suitable rider, and never to two at once.

## Technology

| Technology | Why it is used here |
|---|---|
| Haversine formula | Measures the distance between two points on the map |
| Partial unique index | A PostgreSQL rule: one open job per order and one per rider |
| Transaction | The offer and its notification are saved together |

## How it works

1. The restaurant marks the food ready
2. The system lists riders who are approved, online, free and in the restaurant's city
3. The nearest one is asked first
4. No answer in time, or Reject: the next one is asked
5. No rider at all: the admin sees a warning and can choose one

## Screens

- Request with a countdown on `/rider`
- Rider state on `/owner` and `/admin/orders`

## Data

- Assignment: OFFERED, ACCEPTED, REJECTED, EXPIRED, CANCELLED, COMPLETED

## Server functions

- `runDispatch` in `src/server/services/dispatch.ts`
- `assignRider` for admins

## Rules

- A suitable rider is approved, online, free, in the restaurant's city and seen in the last 2 minutes
- The nearest rider is asked first. Riders without a known position are asked last
- A request expires after 45 seconds. Admins can change this
- A rider who rejected an order is not asked again for it

## Security

| Danger | Protection |
|---|---|
| One order given to two riders | The database refuses the second one |
| Accepting an old request | The time and status are checked again when the rider presses Accept |
| A rider who closed the page | Riders not seen for 2 minutes are skipped |

Also:

- The database decides who won the order, not the screen

## Acceptance checklist

- [x] Two riders at the same moment: exactly one gets the order
- [x] A rejected or expired request moves to the next rider
- [x] A rider from the other city is not asked, even when nearer
- [x] An admin sees orders that wait for a rider

## Tests

- `tests/integration/delivery.test.ts`: nearest rider, two cities, expiry, many runs together, two riders at once

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).

## Known limits

- Dispatch runs when a rider, restaurant order or admin page refreshes, because Vercel has no program that runs all the time
