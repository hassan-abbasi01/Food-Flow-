# Lesson 14: Deployment

## What we built

A project that is ready to go online.

**Real-world comparison:** moving from a practice kitchen to a real street. The recipes stay the same, but there are new keys and a new cash box.

## 1. The three services

| Service | Job |
|---|---|
| GitHub | Keeps the code and its history |
| Neon | Keeps the data |
| Vercel | Runs the site and gives it an HTTPS address |

## 2. Development and production are separate

Production has its own database and its own secret. A mistake during practice can then never delete real orders.

## 3. What Vercel runs

```
prisma generate  ->  prisma migrate deploy  ->  next build
```

First the database code is made, then new tables are added, then the site is built. If one step fails, the old version stays online.

## 4. Secrets

A secret is a password for a program. It goes in Vercel's settings, never in Git, because Git keeps old versions forever.

## Practical task

Follow "Put it online" in the [README](../../README.md#put-it-online-vercel-and-neon). Then open the site on your phone, go online as a rider and test the real GPS.

**Think about it:** why does GPS work on `localhost` and on HTTPS, but not on a normal `http://` address?
