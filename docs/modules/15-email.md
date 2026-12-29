# Module 15: Email

**Status:** Built and tested with a test mail server (29 December 2026). It needs your own email account to send real mail

## In simple words

When the restaurant accepts an order, the customer gets an email that says the order is being processed.

## Goal

Tell the customer by email, and never lose or repeat the message.

## Technology

| Technology | Why it is used here |
|---|---|
| Nodemailer | Sends email through any SMTP account, such as Gmail. It is free |
| PostgreSQL | Keeps each email until it is sent. This is called an outbox |
| Next.js `after` | Sends the email after the owner's screen has already answered |

## How it works

1. The owner presses **Accept**
2. The new status and the email are saved together in the database
3. The owner's screen answers at once. The mail server is contacted afterwards
4. If sending fails, the site tries again after 2, 4, 8 and 16 minutes, 5 tries in total
5. An email that is still waiting after 2 hours is dropped, because the news is old

## Screens

- `/admin/emails`: every email, its text, and if it was sent

## Data

- Email: order, address, subject, text, status, tries, last error
- Status: QUEUED, SENT, FAILED

## Server functions

- `queueAcceptedEmail`, `sendQueuedEmails`, `listEmails` in `src/server/services/emails.ts`

## Rules

- One "accepted" email for each order. The database refuses a second one
- No email for a rejected order. The customer sees the reason on the site
- Addresses that end in `.test` are sample accounts and are never contacted

## Security

| Danger | Protection |
|---|---|
| The email password leaks | It is in `.env`, which Git ignores. Use an app password, not your normal one |
| Someone reads the email on its way to the mail server | The connection must be encrypted, or nothing is sent |
| Harmful code in a name | Text is made safe before it goes into the email |
| Other people read customers' emails | Only admins can open `/admin/emails` |

## Acceptance checklist

- [x] The email is written on Accept, and not on Reject
- [x] Three runs at the same moment send one email
- [x] A mail server that is down does not stop the order, and the email is sent later
- [x] Only admins can read the list
- [ ] A real email received in a real inbox

## Tests

- `tests/integration/emails.test.ts` uses a small mail server inside the test
- `tests/e2e/order.spec.ts` checks the email in the admin panel

## Known limits

- Tries happen when a kitchen or admin page is open, because Vercel has no program that runs all the time
- If the server stops in the exact moment between sending and saving, one email could be sent twice
- Email addresses are not verified when people sign up
