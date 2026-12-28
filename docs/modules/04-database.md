# Module 4: Database

**Status:** Done on local PostgreSQL (28 December 2026). Not yet run on Neon, because no connection address was available

## Goal

Keep all data in a real PostgreSQL database.

## Screens

- No new screens. Every page reads the database

## Data

- The 17 models of the specification, plus option groups, options, platform settings, the admin record and the Better Auth tables
- Money is a whole number of rupees

## Server functions

- `npm run db:migrate`, `npm run db:seed`, `npm run db:admin`

## Rules

- Prisma stays on 7.10.1, because Better Auth does not support version 8 yet
- Partial unique indexes allow one open rider job per order and per rider
- A check makes sure that total = subtotal + delivery fee
- Neon: the site uses the pooled address and migrations use the direct one

## Security

- Connection addresses live in `.env`, which Git ignores
- Tests stop if the test database is the same as the real one
- The seed refuses to run in production

## Acceptance checklist

- [x] Migrations run on an empty database
- [x] The seed can run twice without duplicates
- [x] No sample data is left in the page code
- [ ] Migrations and the site run on Neon

## Tests

- The integration and browser tests use a real PostgreSQL test database

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).

## Known limits

- The local database is for development only
