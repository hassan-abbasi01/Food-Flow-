# Module 14: Deployment

**Status:** Online since 30 December 2026 at https://food-flow-pk.vercel.app

## In simple words

Moving the project from your computer to the internet.

## Goal

Put the site online.

## Technology

| Technology | Why it is used here |
|---|---|
| GitHub | Keeps the code and its history |
| Vercel | Runs the site and gives it HTTPS |
| Neon | PostgreSQL online |

## How it works

```
git push -> GitHub (main) -> Vercel builds the site -> https://food-flow-pk.vercel.app
                                  |                              |
                     prisma migrate deploy                  Prisma Client
                    (DATABASE_URL_UNPOOLED)                (DATABASE_URL)
                                  |                              |
                                  +------> Neon PostgreSQL <-----+
```

1. A push to `main` on GitHub starts a new deployment by itself
2. Vercel runs `vercel-build`: it updates the tables in Neon, then builds the site
3. If the update of the tables fails, the old site stays online

### How Prisma, Neon and Vercel are connected

The database `foodflow-db` was made inside Vercel, with its Neon integration. The integration adds the addresses of the database to the Vercel project, so nobody copies a password by hand.

| Setting | Added by | Used for |
|---|---|---|
| `DATABASE_URL` | Neon integration | The site. It is a pooled address, made for many short connections. Read in `src/server/db.ts` |
| `DATABASE_URL_UNPOOLED` | Neon integration | Updating the tables. Read in `prisma7.config.ts` |
| `BETTER_AUTH_SECRET` | Us | Protects sign-in |
| `BETTER_AUTH_URL` | Us | The address of the site. Change it if you add your own domain |

The site and the database are both in Singapore (`sin1`), so they answer each other quickly. `vercel.json` sets this for the site.

These settings exist for production only. A deployment of another branch has no database, so its build fails and cannot touch the live data.

### Where the pictures are

The photos are in `public/images`, inside the project. Vercel serves them and makes smaller versions for phones. Cloudinary is not needed, because owners choose from these photos and cannot upload their own.

Do not run `vercel env pull` or `vercel link` without care: they write `.env.local`, and that can connect your computer to the live database.

## Screens

- No new screens

## Data

- A separate production database on Neon

## Server functions

- `vercel-build` updates the tables, then builds the site

## Rules

- Production has its own database and secrets
- If a migration fails, the new version does not go live

## Security

| Danger | Protection |
|---|---|
| Secrets in the code | They are stored in Vercel's settings, not in Git |
| Someone reads the traffic | Vercel serves the site over HTTPS |
| Sample accounts on the real site | The seed refuses to run in production |

Also:

- Secrets are stored in Vercel, never in Git
- Sample accounts are refused in production

## Acceptance checklist

- [x] The production build works on this computer
- [x] A fresh copy runs by following the README
- [x] Code pushed to GitHub
- [x] Neon production database created
- [x] Settings added in Vercel
- [ ] Email settings added in Vercel, if you want emails: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM`
- [x] First deployment finished
- [ ] First admin created with `npm run db:admin`
- [ ] One complete order placed on the live site
- [ ] GPS tried on a real phone

## Tests

- The steps are in the [README](../../README.md#put-it-online-vercel-and-neon)

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).

## Known limits

- Vercel's free Hobby plan is for personal, non-commercial use. Check its terms before running a real business
