# Module 2: Restaurant browsing

**Status:** Planned

## Goal

Customers find a restaurant and choose exactly what they want to eat.

## Screens

- `/restaurants`: search, cuisine, rating, delivery fee and open-now filters kept in the web address
- `/restaurants/[slug]`: item window with options, for example size and extras

## Data

- Option groups and options are added to the menu item type
- Mock data only

## API

- None. Pages read through `src/server/data`

## Rules

- An option group can be required or optional, with a minimum and maximum number of choices
- An item price is its base price plus the chosen options
- Sold-out items and closed restaurants cannot be ordered

## Security

- Text from the web address is checked before use

## Acceptance checklist

- [ ] A shared filter link opens with the same filters
- [ ] A required option blocks Add until it is chosen
- [ ] The displayed price changes with the options

## Test results

Not built yet.
