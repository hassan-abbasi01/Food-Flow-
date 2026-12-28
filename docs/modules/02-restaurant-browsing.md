# Module 2: Restaurant browsing

**Status:** Done (28 December 2026)

## Goal

Customers find a restaurant and choose exactly what they want to eat.

## Screens

- `/restaurants`: search, cuisine, rating, free delivery, open now and sorting
- `/restaurants/[slug]`: menu, reviews, about, and a window for sizes and extras

## Data

- Restaurant, MenuCategory, MenuItem, OptionGroup, Option

## Server functions

- `src/server/data/restaurants.ts` reads restaurants and menus
- `src/lib/restaurant-filter.ts` filters and builds the web address

## Rules

- Filters are kept in the web address, so a link can be shared
- An option group has a minimum and maximum number of choices
- Item price is the base price plus the chosen options
- Sold-out items and closed restaurants cannot be ordered

## Security

- Values from the web address are checked before use
- Only approved restaurants are shown

## Acceptance checklist

- [x] Filters stay after a refresh or in a shared link
- [x] A required option blocks the Add button until it is chosen
- [x] The price changes with the options
- [x] A closed restaurant takes no orders

## Tests

- `tests/unit/restaurants.test.ts`
- `tests/e2e/features.spec.ts`: search and filters, item with sizes, closed restaurant

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).
