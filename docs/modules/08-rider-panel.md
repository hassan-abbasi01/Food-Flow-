# Module 8: Rider panel

**Status:** Planned

## Goal

Riders accept work and complete deliveries from a phone.

## Screens

- `/rider`, `/rider/history`, `/rider/earnings`, `/rider/profile`

## Data

- RiderProfile: vehicle, plate, approval, online state
- RiderAssignment

## API

- Go online or offline
- Accept or reject an offer
- Arrive, pick up, start, deliver, report failure

## Rules

- Only approved riders can go online
- A rider with an active order cannot go offline
- A failed delivery needs a reason

## Security

- Each action checks that the assignment belongs to this rider
- The customer's address and phone are hidden after the delivery ends

## Acceptance checklist

- [ ] A full delivery works on a 375 px screen
- [ ] Earnings equal the sum of finished deliveries
- [ ] Another rider's order cannot be changed

## Test results

Not built yet.
