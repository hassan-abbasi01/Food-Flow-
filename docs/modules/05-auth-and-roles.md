# Module 5: Authentication and roles

**Status:** Planned

## Goal

People sign in, and each person can only open their own panel.

## Screens

- `/sign-in`, `/sign-up`, `/account`
- Rider and restaurant application forms

## Data

- User role: CUSTOMER, RESTAURANT_OWNER, RIDER, ADMIN
- Application status: PENDING, APPROVED, REJECTED, SUSPENDED

## API

- Better Auth handler at `/api/auth/[...all]`

## Rules

- Public sign-up always creates a CUSTOMER
- Approval changes the role
- Admins are created by the seed script only

## Security

- Every server function checks the session and the role; hiding a link is not security
- Sign-in attempts are rate limited

## Acceptance checklist

- [ ] Each role is refused by the other three panels
- [ ] A role sent in the sign-up request is ignored
- [ ] Sign out ends the session

## Test results

Not built yet.
