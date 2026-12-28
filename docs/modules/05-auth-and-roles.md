# Module 5: Sign-in and roles

**Status:** Done (28 December 2026)

## Goal

People sign in, and each person can only open their own panel.

## Screens

- `/sign-up`, `/sign-in`, `/account`
- `/partner`: apply as a rider or a restaurant

## Data

- Roles: CUSTOMER, RESTAURANT_OWNER, RIDER, ADMIN
- Application: PENDING, APPROVED, REJECTED, SUSPENDED

## Server functions

- Better Auth at `/api/auth/[...all]`
- `applyAsRider`, `applyAsRestaurant`
- `requirePageRole` for pages, `requireRole` for services

## Rules

- Public sign-up always creates a CUSTOMER
- The role changes only when an admin approves
- Admins are created only from the command line

## Security

- Passwords are hashed by Better Auth
- The role is read from the database on every request
- Sign-in is limited to 10 tries a minute and sign-up to 5
- Suspending a person ends their sessions at once

## Acceptance checklist

- [x] Visitors are sent to sign in, and other roles to their own panel
- [x] A role sent in the sign-up request is ignored
- [x] Sign out ends the session, even for a copied cookie

## Tests

- `tests/e2e/features.spec.ts`: sign-up, application, roles
- `tests/e2e/safety.spec.ts`: sign out
- `tests/integration/delivery.test.ts`: approval and suspension

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).

## Known limits

- No password reset and no email verification, because no email service is connected
