# Module 12: Super admin

**Status:** Planned

## Goal

Run the platform from one place.

## Screens

- `/admin` with restaurants, users, riders, orders, dispatch, payments, reports and settings

## Data

- Platform settings: commission percentage, delivery fee
- Audit record of admin actions

## API

- Approve, reject, suspend
- Assign or reassign a rider
- Change settings

## Rules

- New fees apply to new orders only
- Reassignment keeps the earlier assignment in history

## Security

- Every admin action checks the ADMIN role and is recorded

## Acceptance checklist

- [ ] Suspending a restaurant hides it from customers
- [ ] Reports match the order table
- [ ] Changing the commission does not change old orders

## Test results

Not built yet.
