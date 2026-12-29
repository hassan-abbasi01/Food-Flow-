# Module 5: Sign-in and roles

**Status:** Done (updated 29 December 2026)

## In simple words

People create an account and sign in. Each person can open only their own panel.

## Goal

People sign in, and each person can only open their own panel.

## Technology

| Technology | Why it is used here |
|---|---|
| Better Auth | Handles passwords, sessions and cookies. This is hard to write safely by hand |
| Session cookie | Shows the server who you are on each request. Page scripts cannot read it |
| PostgreSQL | Stores accounts, sessions and the number of recent tries |

## How it works

1. Sign-up always makes a CUSTOMER
2. A customer applies at `/partner` to become a rider or restaurant owner
3. The admin approves, and the role changes
4. An admin can also add a restaurant and make its owner's login
5. On each request the server reads the role from the database again

## Screens

- `/sign-up`, `/sign-in`, `/account`
- `/partner`: apply as a rider or a restaurant

## Data

- Roles: CUSTOMER, RESTAURANT_OWNER, RIDER, ADMIN
- Application: PENDING, APPROVED, REJECTED, SUSPENDED

## Server functions

- Better Auth at `/api/auth/[...all]`
- `applyAsRider`, `applyAsRestaurant`
- `createRestaurant`, `resetOwnerPassword`: for admins
- `requirePageRole` for pages, `requireRole` for services

## Rules

- Public sign-up always creates a CUSTOMER
- Only an admin gives a role: by approving an application, or by adding a restaurant
- Admins are created only from the command line

## Security

| Danger | Protection |
|---|---|
| A stolen database | Passwords are stored as scrypt hashes, not as text |
| Password guessing | 10 sign-in, 5 sign-up and 5 password-change tries a minute |
| Choosing your own role | The role field is refused in the sign-up request |
| Opening another panel | `requirePageRole` guards pages and `requireRole` guards every action |
| A suspended person stays signed in | Suspending deletes all their sessions |
| A bad link sends you to a fake site after sign-in | Only addresses inside this site are followed |

Also:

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
- `tests/integration/delivery.test.ts`: approval, suspension, owner accounts

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).

## Known limits

- No password reset for customers and riders, and no email verification, because only the order email is built (see [Module 15](15-email.md))
