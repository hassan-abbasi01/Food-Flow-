# Lesson 4: The database

## What we built

Tables for everything the platform remembers, in PostgreSQL.

**Real-world comparison:** a filing cabinet. Each table is a drawer, each row is one form, and an id on one form points to another form.

## 1. Three words to know

| Word | Meaning |
|---|---|
| Schema | The plan of the tables: `prisma/schema.prisma` |
| Migration | A saved step that changes the tables: `prisma/migrations` |
| Seed | Sample data for development: `prisma/seed.ts` |

## 2. A table in Prisma

```prisma
model Review {
  id         String @id @default(cuid())
  orderId    String @unique
  foodRating Int
}
```

- `@id` gives each row its own identity.
- `@unique` on `orderId` means one order can have only one review. The database refuses a second one, even if our code has a mistake.

## 3. Transactions

A **transaction** means "all or nothing". When an order is placed, we save the order, its items, its history and its payment. If one step fails, none of them is saved.

```ts
await db.$transaction(async (tx) => { /* every step uses tx */ });
```

## 4. Local database and Neon

The project runs a real PostgreSQL on your computer. **Neon** is PostgreSQL in the cloud. Only the address in `.env` changes, not the code.

## Practical task

1. Start the database: `npm run db:local`.
2. In another terminal, run `npx prisma studio`. A page opens with all tables.
3. Open the `Restaurant` table and change a `tagline`. Save.
4. Refresh the site and find your new text.

**Think about it:** why do we store money as whole rupees, not as numbers with decimals?
