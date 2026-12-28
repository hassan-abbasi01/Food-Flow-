# Module 10: GPS and live tracking

**Status:** Done (28 December 2026). Not yet tried on a real phone

## Goal

Customers follow the real rider on a map.

## Screens

- `/orders/[id]`: map, route, estimated arrival
- `/rider`: location sharing

## Data

- RiderLocation keeps only the latest position
- The road route is saved with the assignment and used again

## Server functions

- `POST /api/rider/location`
- `getLiveDelivery` and `getTrackedOrder`

## Rules

- Positions come only from the rider's real GPS. There is no simulated movement
- Sent every 6 seconds during a delivery and once a minute while waiting
- A position older than 1 minute is shown as old
- No route means no arrival time. The site never guesses
- Going offline deletes the position

## Security

- Only that order's customer, its rider and admins can see the position, and only during the delivery
- Positions are refused from riders who are not approved and online
- Other websites cannot send a position
- The routing service receives coordinates only

## Acceptance checklist

- [x] A stranger cannot see the order or the rider
- [x] An old position is marked as old and gives no arrival time
- [x] The map works when routing fails
- [x] A rider who blocks location sees how to fix it
- [x] The rider's marker moves on the customer's screen without a refresh
- [ ] A real ride with a phone over HTTPS

## Tests

- `tests/unit/geo.test.ts`, `tests/integration/delivery.test.ts`
- `tests/e2e/order.spec.ts` uses the browser's test GPS and a stand-in for the routing service
- The real OSRM service was called once by hand with the same request: 6.6 km, 121 road points

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).

## Known limits

- Phones usually stop GPS in the browser when the screen is locked
- OSRM and OpenStreetMap are free public services without a guarantee
