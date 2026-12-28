# FoodFlow AI

A multi-restaurant food delivery platform with separate experiences for customers, restaurant owners, riders and platform admins.

> **Current stage:** Module 1 of 14. All nine screens work with sample data. There is no backend, sign-in or real ordering yet, and rider movement is simulated.

## Features

- Restaurant search with cuisine, open-now and free-delivery filters
- Menus with categories, and a cart limited to one restaurant
- Checkout with cash on delivery selection
- Order tracking with a timeline, map, route and estimated arrival (demo mode)
- Kitchen board and sales chart for restaurant owners
- Phone-first delivery screen for riders
- Platform overview and approvals for admins

## Tech stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Leaflet with OpenStreetMap, Vitest and Playwright. PostgreSQL (Neon), Prisma and Better Auth join in Modules 4 and 5.

## Getting started

You need Node.js 24 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Page | Address |
|---|---|
| Customer site | `/` |
| Sample order tracking | `/orders/FF12345` |
| Rider | `/rider` |
| Restaurant owner | `/owner` |
| Super admin | `/admin` |

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the site for development |
| `npm run build` | Create the production build |
| `npm run lint` | Check code style and common mistakes |
| `npm run typecheck` | Check TypeScript types |
| `npm test` | Run unit tests |
| `npm run test:e2e` | Run browser tests (needs Chrome and a fresh build) |

## Project structure

```
docs/modules     Specification for each module
docs/learn       Lesson for each finished module
src/app          Pages
src/components   Reusable interface pieces
src/lib          Pure logic: cart, money, distance, filters
src/server       Data access, server only
src/mocks        Sample data, replaced in Module 4
tests            Unit and browser tests
```

## Roadmap

| # | Module | Status |
|---|---|---|
| 1 | [Setup and UI](docs/modules/01-setup-and-ui.md) | Done |
| 2 | [Restaurant browsing](docs/modules/02-restaurant-browsing.md) | Planned |
| 3 | [Cart and checkout](docs/modules/03-cart-and-checkout.md) | Planned |
| 4 | [Neon and Prisma](docs/modules/04-database.md) | Planned |
| 5 | [Authentication and roles](docs/modules/05-auth-and-roles.md) | Planned |
| 6 | [Order lifecycle](docs/modules/06-order-lifecycle.md) | Planned |
| 7 | [Restaurant panel](docs/modules/07-restaurant-panel.md) | Planned |
| 8 | [Rider panel](docs/modules/08-rider-panel.md) | Planned |
| 9 | [Dispatch](docs/modules/09-dispatch.md) | Planned |
| 10 | [GPS and live tracking](docs/modules/10-live-tracking.md) | Planned |
| 11 | [Payments](docs/modules/11-payments.md) | Planned |
| 12 | [Super admin](docs/modules/12-super-admin.md) | Planned |
| 13 | [Notifications, reviews and testing](docs/modules/13-notifications-and-testing.md) | Planned |
| 14 | [Deployment](docs/modules/14-deployment.md) | Planned |

## Limits of the free map services

OpenStreetMap tiles suit development and light use, not heavy production traffic. The route on the sample order was fetched once from the public OSRM server and saved in the project.

## Credits

Food photos are from Unsplash. See [image credits](docs/image-credits.md).
