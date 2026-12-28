# Module 3: Cart and checkout

**Status:** Planned

## Goal

The cart survives a page refresh, and checkout collects a complete, valid address.

## Screens

- `/cart`
- `/checkout`: address form with a map pin, note, payment choice

## Data

- Cart in browser storage, with a version number
- Address: label, line, area, city, phone, latitude, longitude

## API

- None yet

## Rules

- One cart holds food from one restaurant
- The same item with different options is a separate line
- The map pin sets the coordinates, so no paid address search is needed

## Security

- Saved carts are validated with Zod, because browser storage can be edited
- Totals shown here are for display only

## Acceptance checklist

- [ ] Refresh keeps the cart
- [ ] Damaged cart data is ignored safely
- [ ] Form errors appear beside the field and are read by screen readers

## Test results

Not built yet.
