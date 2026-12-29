# Module 12: Super admin

**Status:** Done (updated 29 December 2026)

## In simple words

The control room. The admin sees every order and decides who may join.

## Goal

Run the platform from one place.

## Technology

| Technology | Why it is used here |
|---|---|
| Server Components | Read the numbers on the server |
| PostgreSQL grouping | Adds up sales and commission |
| Polling | The overview refreshes every 15 seconds and orders every 10 |

## How it works

1. **Dashboard** shows live orders in four groups: with the restaurant, in the kitchen, ready for a rider, on the road
   It also shows what each restaurant is doing: orders received, not answered, accepted, rejected, in the kitchen and delivered, for today, 7 days or all time
2. **Orders** shows who has each order now, for all restaurants or for one
3. **Restaurants** and **Riders**: approve, reject, suspend. The admin can also add a restaurant with its owner's login, and make a new password for an owner
4. **Emails** shows each message and if it was sent
5. The admin does not accept orders. That is the restaurant's job

## Screens

- `/admin`: overview and applications
- `/admin/orders`, `/restaurants`, `/riders`, `/users`, `/payments`, `/emails`, `/reports`, `/settings`

## Data

- PlatformSettings: commission, delivery fee, rider pay, request time
- AuditLog: who did what, and when

## Server functions

- `setRestaurantStatus`, `setRiderStatus`, `setUserSuspended`
- `assignRider`, `stopOrder`, `saveSettings`
- `createRestaurant`, `resetOwnerPassword`
- `getRestaurantActivity`: the counts for each restaurant

## Rules

- New fees apply to new orders only
- Changing the rider keeps the earlier assignment in the history
- A rider with an active delivery cannot be suspended
- Stopping an order needs a reason

## Security

| Danger | Protection |
|---|---|
| Someone acts as an admin | Every function checks the ADMIN role in the database |
| A password leaks from the records | It is shown once. The database has only its hash, and the audit record does not have it |
| Nobody knows who changed something | Each admin action is written to a record with name and time |
| An attacker makes a new admin on the site | Not possible. Admins are made only from the command line |

Also:

- Every function checks the ADMIN role
- Every change is written to the audit record
- Admin accounts cannot be suspended from the site

## Acceptance checklist

- [x] Only approved restaurants are visible to customers
- [x] A new commission does not change old orders
- [x] Other roles are refused
- [ ] An automatic test compares the reports with the order table

## Tests

- `tests/integration/delivery.test.ts`: reassign, stop, approve, suspend, add a restaurant
- `tests/integration/orders.test.ts`: commission, counts for each restaurant
- `tests/e2e/features.spec.ts`: approval

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).
