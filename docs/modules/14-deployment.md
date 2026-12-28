# Module 14: Deployment

**Status:** Planned

## Goal

Put the site online.

## Screens

- No new screens

## Data

- Production branch on Neon

## API

- None

## Rules

- Production has its own database and secrets
- Migrations run before the new version goes live
- Real GPS is tested on a phone, because it needs HTTPS

## Security

- Secrets are stored in Vercel, never in Git
- Demo accounts are not created in production

## Acceptance checklist

- [ ] The live site passes a short smoke test
- [ ] A new clone runs by following the README

## Test results

Not built yet.
