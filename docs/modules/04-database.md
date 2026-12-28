# Module 4: Neon and Prisma

**Status:** Planned

## Goal

Replace mock data with a real PostgreSQL database.

## Screens

- No new screens. Browsing pages read the database

## Data

- All 17 models: User, Restaurant, RestaurantStaff, MenuCategory, MenuItem, Cart, CartItem, Address, Order, OrderItem, OrderStatusHistory, Payment, RiderProfile, RiderAssignment, RiderLocation, Notification, Review
- Also option groups, options, platform settings and the Better Auth tables
- Money is a whole number of rupees

## API

- None. Only `src/server/data` changes

## Rules

- `prisma`, `@prisma/client` and `@prisma/adapter-pg` stay on 7.10.1, the newest major version Better Auth supports
- Partial unique indexes allow one active rider per order and one active order per rider
- The app uses the pooled Neon address; migrations use the direct one

## Security

- Connection strings live in `.env`, which Git ignores
- Tests only ever use the separate test database

## Acceptance checklist

- [ ] Migrations run on an empty database
- [ ] The seed can run twice without duplicates
- [ ] No page imports from `src/mocks`

## Test results

Not built yet.
