# Module 13: Notifications, reviews and testing

**Status:** Planned

## Goal

Tell people what changed, collect reviews and test the whole product.

## Screens

- Notification list in each panel
- Review form after delivery

## Data

- Notification, Review

## API

- Read and mark notifications
- Create a review

## Rules

- A notification is saved in the same transaction as its event
- One review per delivered order

## Security

- Users only read their own notifications
- Full review of roles, addresses and locations

## Acceptance checklist

- [ ] One order passes through customer, restaurant, rider and admin in a browser test
- [ ] Only the customer of a delivered order can review it
- [ ] Keyboard and contrast checks pass

## Test results

Not built yet.
