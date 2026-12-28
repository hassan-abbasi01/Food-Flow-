# Module 1: Setup and premium UI

**Status:** Done (28 December 2026)

## Goal

Create the project and build all nine main screens with sample data.

## Screens

| Address | Screen |
|---|---|
| `/` | Home |
| `/restaurants` | Restaurant list with search, filters and sorting |
| `/restaurants/[slug]` | Menu, reviews, about, cart |
| `/cart` | Cart |
| `/checkout` | Address, payment choice, summary |
| `/orders/FF12345` | Order tracking |
| `/rider` | Rider delivery screen |
| `/owner` | Restaurant dashboard |
| `/admin` | Super admin dashboard |

## Data

- Sample data in `src/mocks`, read only through `src/server/data`.
- Money is a whole number of rupees.

## API

None in this module.

## Rules

- One cart holds food from one restaurant.
- Simulated movement always shows a "Demo mode" label.
- Arrival time is always called an estimate.
- Online payment can be selected but blocks the next step, because no provider is connected.
- Features without a backend say which module they arrive in.

## Security

- No accounts, personal data or secrets exist yet.
- The panels are open to everyone until Module 5, so the site must not be used with real data.

## Acceptance checklist

- [x] All nine screens open and return 404 for unknown restaurants and orders
- [x] No sideways scrolling at 375, 768 and 1440 px
- [x] No browser console errors and no broken images
- [x] Totals update when the cart changes
- [x] Charts can be read with the keyboard and as a table
- [x] Animations respect the reduced-motion setting

## Test results

| Check | Result |
|---|---|
| ESLint | Pass |
| TypeScript | Pass |
| Unit tests | 15 of 15 pass |
| Production build | Pass |
| Browser tests (Chrome) | 21 of 21 pass |
| `npm run dev` | Starts, home page returns 200 |

**Found and fixed:** the search form reloaded the whole page, which lost typed text and reset the cart. It now uses the Next.js `Form` component, and a browser test covers it.

**Not tested:** Firefox, Safari, real phones and a screen reader. The reduced-motion setting is in the CSS but has no automatic test.

## Known limits

- The cart returns to the sample items after a page refresh. Module 3 saves it.
- The sample order always shows the same items, whatever is in the cart.
