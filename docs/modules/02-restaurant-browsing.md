# Module 2: Restaurant browsing

**Status:** Done (updated 29 December 2026)

## In simple words

Customers look for a restaurant in Islamabad or Rawalpindi, open its menu and choose sizes and extras.

## Goal

Customers find a restaurant and choose exactly what they want to eat.

## Technology

| Technology | Why it is used here |
|---|---|
| React Server Components | The server reads the database and sends a finished page |
| Prisma | Loads restaurants, menus and options |
| URL parameters | Filters are kept in the web address, for example `?city=Rawalpindi&cuisine=Pizza` |

## How it works

1. The page asks `listRestaurants` for all approved restaurants
2. `filterRestaurants` keeps those that match the city, search and other filters, in the browser, so it feels instant
3. The address changes with each filter, so the search can be shared

## Screens

- `/restaurants`: search, city, cuisine, rating, free delivery, open now and sorting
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

| Danger | Protection |
|---|---|
| Strange values in the web address | `filterFromParams` accepts only known cities and sorting, and cuts long text |
| Seeing a restaurant that is not approved | The database search asks only for APPROVED restaurants |
| Private data of reviewers | Only the first name of a reviewer is sent to the page |

Also:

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
