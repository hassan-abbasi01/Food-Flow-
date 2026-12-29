# Module 1: Setup and UI

**Status:** Done (updated 29 December 2026)

## In simple words

The look of the site: colours, buttons, cards and page layouts. Every other module uses these pieces.

## Goal

Create the project, the design system and the main screens of all four panels.

## Technology

| Technology | Why it is used here |
|---|---|
| Next.js 16 (App Router) | Each folder in `src/app` is a page. Most pages are made on the server, so they load quickly |
| React 19 | Builds pages from small reusable pieces |
| Tailwind CSS 4 | Styles are written next to the element. The colours and sizes are in one file |
| next/font and next/image | Serve the font from our own site and shrink photos for each screen |

## How it works

1. `src/app/globals.css` holds the design values: colours, text sizes, corners, shadows
2. `src/components/ui` holds the basic pieces, such as Button, Field and Dialog
3. Pages put these pieces together. Change a value once and it changes everywhere

## Screens

- Customer: `/`, `/restaurants`, `/restaurants/[slug]`, `/cart`, `/checkout`, `/orders/[id]`
- Panels: `/owner`, `/rider`, `/admin`

## Data

- Module 1 used sample data. Module 4 replaced it with the database

## Server functions

- None

## Rules

- White pages, near-black buttons and headings, photo cards for the cuisines, and an original logo
- Accent colours never fill a button. The heaviest text weight is 600. Controls have 4 px corners and cards have 8 px
- Animations respect the reduced-motion setting
- Every page works at 375, 768 and 1440 px

## Security

| Danger | Protection |
|---|---|
| Harmful code typed into a name or review | React shows it as plain text and never runs it |
| A form is changed in the browser | Forms only help the user. The server checks everything again |

Also:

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
