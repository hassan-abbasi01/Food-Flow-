# Module 14: Deployment

**Status:** Prepared, not online. This needs your GitHub, Vercel and Neon accounts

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

1. Push the code to GitHub
2. Create a database on Neon
3. Import the project in Vercel and add the settings
4. Vercel updates the tables, then builds the site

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
- [ ] Neon production database created
- [ ] Four settings added in Vercel: `DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
- [ ] Email settings added in Vercel, if you want emails: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM`
- [ ] First deployment finished
- [ ] First admin created with `npm run db:admin`
- [ ] One complete order placed on the live site
- [ ] GPS tried on a real phone

## Tests

- The steps are in the [README](../../README.md#put-it-online-vercel-and-neon)

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).

## Known limits

- Vercel's free Hobby plan is for personal, non-commercial use. Check its terms before running a real business
