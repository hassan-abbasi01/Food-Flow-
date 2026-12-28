# Module 13: Notifications, reviews and testing

**Status:** Done (28 December 2026)

## Goal

Tell people what changed, collect reviews and test the whole product.

## Screens

- `/notifications` with an unread count in every panel
- Review form on a delivered order

## Data

- Notification, Review

## Server functions

- `notify`, `markAllRead`, `reviewOrder`

## Rules

- A notification is saved together with its event
- One review for each delivered order
- The restaurant and rider ratings change in the same step

## Security

- People only read their own notifications
- Only the customer of a delivered order can review it

## Acceptance checklist

- [x] One order passes through customer, restaurant, rider and admin in a browser test
- [x] A second review is refused
- [ ] A full keyboard, contrast and screen reader check

## Test results

Run on 28 December 2026 on Windows 10 with Chrome and local PostgreSQL.

| Check | Result |
|---|---|
| ESLint | Pass |
| TypeScript | Pass |
| Unit tests | 18 of 18 pass |
| Integration tests | 23 of 23 pass |
| Production build | Pass |
| Browser tests | 44 of 44 pass, in two runs (41, then 3 new ones) |
| Fresh copy, following the README | Pass: install, tables, sample data, first admin, site, sign-in |

Not tested: Firefox, Safari, real phones and screen readers.

## Known limits

- Notifications appear inside the site only. There are no emails, SMS or push messages
