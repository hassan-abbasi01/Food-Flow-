# Module 1: Setup and UI

**Status:** Done (28 December 2026)

## Goal

Create the project, the design system and the main screens of all four panels.

## Screens

- Customer: `/`, `/restaurants`, `/restaurants/[slug]`, `/cart`, `/checkout`, `/orders/[id]`
- Panels: `/owner`, `/rider`, `/admin`

## Data

- Module 1 used sample data. Module 4 replaced it with the database

## Server functions

- None

## Rules

- Red, white and charcoal design with an original logo
- Animations respect the reduced-motion setting
- Every page works at 375, 768 and 1440 px

## Security

- No company names, logos or copyrighted artwork
- Photos have a free licence. See [image credits](../image-credits.md)

## Acceptance checklist

- [x] No sideways scrolling at 375, 768 and 1440 px
- [x] No browser console errors and no broken images
- [x] Unknown pages, restaurants and orders return 404

## Tests

- `tests/e2e/screens.spec.ts` opens the main pages of every panel at three widths

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).

## Known limits

- Not tested in Firefox, Safari, on a real phone or with a screen reader
