# Module 8: Rider panel

**Status:** Done (28 December 2026)

## Goal

Riders accept work and complete deliveries from a phone.

## Screens

- `/rider`: request or active delivery
- `/rider/history`: jobs and earnings
- `/rider/profile`

## Data

- RiderProfile: vehicle, plate, approval, online
- RiderAssignment

## Server functions

- `setOnline`, `acceptOffer`, `rejectOffer`
- `arriveAtRestaurant`, `confirmPickup`, `startDelivery`, `confirmDelivery`, `reportFailure`

## Rules

- Only approved riders can go online
- A rider with an active delivery cannot go offline
- A failed delivery needs a reason
- Pay per delivery is fixed when the order is placed

## Security

- Every step checks that the job belongs to this rider
- Before accepting, the rider sees only the area
- After the job, the address and phone number are hidden again

## Acceptance checklist

- [x] A full delivery works on a 375 px screen
- [x] Another rider cannot touch the job
- [x] The rider is paid when the delivery is confirmed

## Tests

- `tests/integration/delivery.test.ts`
- `tests/e2e/order.spec.ts` at phone size

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).
