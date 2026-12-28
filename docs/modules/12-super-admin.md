# Module 12: Super admin

**Status:** Done (28 December 2026)

## Goal

Run the platform from one place.

## Screens

- `/admin`: overview and applications
- `/admin/orders`, `/restaurants`, `/riders`, `/users`, `/payments`, `/reports`, `/settings`

## Data

- PlatformSettings: commission, delivery fee, rider pay, request time
- AuditLog: who did what, and when

## Server functions

- `setRestaurantStatus`, `setRiderStatus`, `setUserSuspended`
- `assignRider`, `stopOrder`, `saveSettings`

## Rules

- New fees apply to new orders only
- Changing the rider keeps the earlier assignment in the history
- A rider with an active delivery cannot be suspended
- Stopping an order needs a reason

## Security

- Every function checks the ADMIN role
- Every change is written to the audit record
- Admin accounts cannot be suspended from the site

## Acceptance checklist

- [x] Only approved restaurants are visible to customers
- [x] A new commission does not change old orders
- [x] Other roles are refused
- [ ] An automatic test compares the reports with the order table

## Tests

- `tests/integration/delivery.test.ts`: reassign, stop, approve, suspend
- `tests/integration/orders.test.ts`: commission
- `tests/e2e/features.spec.ts`: approval

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).
