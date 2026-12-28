# Module 9: Dispatch

**Status:** Planned

## Goal

Offer each ready order to a suitable rider, and never to two at once.

## Screens

- Offer window on `/rider`
- Dispatch state on `/owner` and `/admin`

## Data

- Assignment state: OFFERED, ACCEPTED, REJECTED, EXPIRED, CANCELLED, COMPLETED

## API

- Offer, accept, reject, reassign

## Rules

- Eligible means approved, online, free and with a recent location
- The nearest eligible rider is asked first
- An offer expires after 45 seconds and goes to the next rider
- Expired offers are handled when a panel polls, because Vercel has no always-running worker

## Security

- The database, not the screen, decides who won the order

## Acceptance checklist

- [ ] Two riders accepting together: exactly one succeeds
- [ ] A rejected or expired offer moves to another rider
- [ ] With no riders available, the admin sees the order waiting

## Test results

Not built yet.
