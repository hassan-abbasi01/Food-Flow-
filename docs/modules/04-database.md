# Module 4: Database

**Status:** Done on local PostgreSQL (updated 29 December 2026). Not yet run on Neon, because no connection address was available

## In simple words

The place where everything is kept: users, menus, orders, payments and emails.

## Goal

Keep all data in a real PostgreSQL database.

## Technology

| Technology | Why it is used here |
|---|---|
| PostgreSQL | A reliable database with strong rules |
| Prisma 7 | Turns database tables into TypeScript, so a wrong name is found before the code runs |
| Migrations | Numbered files that change the tables step by step, the same way on every computer |
| embedded-postgres | Runs PostgreSQL from `node_modules`, so nothing has to be installed |

## How it works

1. `prisma/schema.prisma` describes every table
2. `npm run db:migrate` applies the files in `prisma/migrations`
3. `npm run db:seed` adds sample data
4. To look inside, run `npx prisma studio`

## Screens

- No new screens. Every page reads the database

## Data

- The 17 models of the specification, plus option groups, options, platform settings, the admin record, emails and the Better Auth tables
- Money is a whole number of rupees

## Server functions

- `npm run db:migrate`, `npm run db:seed`, `npm run db:admin`

## Rules

- Prisma stays on 7.10.1, because Better Auth does not support version 8 yet
- Partial unique indexes allow one open rider job per order and per rider
- A check makes sure that total = subtotal + delivery fee
- Neon: the site uses the pooled address and migrations use the direct one

## Security

| Danger | Protection |
|---|---|
| SQL injection | Prisma sends values separately from the query text |
| Half-saved data | Related changes run in one transaction: all of them happen, or none |
| Two actions at the same moment | Unique indexes in the database allow only one winner |
| Wrong totals | The database refuses an order where total is not subtotal + delivery fee |
| Tests delete real data | Tests stop if the test database is the same as the real one |

Also:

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
