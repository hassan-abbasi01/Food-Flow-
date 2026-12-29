# Module 13: Notifications, reviews and testing

**Status:** Done (updated 29 December 2026)

## In simple words

Messages inside the site, reviews, and the tests that check the whole project.

## Goal

Tell people what changed, collect reviews and test the whole product.

## Technology

| Technology | Why it is used here |
|---|---|
| PostgreSQL | Keeps notifications and reviews |
| Vitest | Runs unit and service tests |
| Playwright | Opens Chrome and uses the site like a person |

## How it works

1. When something happens, `notify` saves a message in the same transaction
2. The bell shows the unread number
3. After delivery, the customer can rate the food and the rider once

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

| Danger | Protection |
|---|---|
| Reading another person's messages | The search always includes the signed-in person's id |
| False reviews | Only the customer of a delivered order can review it, once |
| A test touches real data | Tests refuse to run on the real database |

Also:

- People only read their own notifications
- Only the customer of a delivered order can review it

## Acceptance checklist

- [x] One order passes through customer, restaurant, rider and admin in a browser test
- [x] A second review is refused
- [ ] A full keyboard, contrast and screen reader check

## Test results

Run on 29 December 2026 on Windows 10 with Chrome and local PostgreSQL.

| Check | Result |
|---|---|
| ESLint | Pass |
| TypeScript | Pass |
| Unit tests | 18 of 18 pass |
| Integration tests | 35 of 35 pass |
| Production build | Pass |
| Browser tests | 47 of 47 pass |
| Fresh copy, following the README | Pass on 28 December. Not repeated since |

On Windows, open the project folder with a capital drive letter (`C:`, not `c:`). With a small letter, Vitest fails with "failed to find the runner".

Not tested: Firefox, Safari, real phones and screen readers.

## Known limits

- Notifications appear inside the site only. The only email is the one in [Module 15](15-email.md). There are no SMS or push messages
