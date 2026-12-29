# Module 8: Rider panel

**Status:** Done (updated 29 December 2026)

## In simple words

A separate panel for the delivery person, made for a phone.

## Goal

Riders accept work and complete deliveries from a phone.

## Technology

| Technology | Why it is used here |
|---|---|
| Browser Geolocation | Reads the phone's real GPS, after the rider allows it |
| Polling | The page asks for new work every 5 seconds |
| Leaflet | Shows the way to the restaurant and the customer |

## How it works

1. An admin approves the rider once
2. The rider goes online
3. When food is ready nearby, a request appears with a countdown
4. The rider presses **Accept** or **Reject**
5. After accepting: arrive, confirm pickup, start delivery, confirm delivery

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

| Danger | Protection |
|---|---|
| Taking another rider's job | Every step checks that the job belongs to this rider |
| Collecting customers' addresses | Full details appear only after accepting, and disappear when the job ends |
| Work by a person who is not approved | Only approved riders can go online |
| Being followed after work | Going offline deletes the saved position |

Also:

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
