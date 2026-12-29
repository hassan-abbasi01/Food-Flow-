# FoodFlow

A food delivery platform for many restaurants. Customers order food, restaurants cook it, riders deliver it with live GPS tracking, and an admin runs the whole platform.

**New here? Read the [complete guide](docs/COMPLETE-GUIDE.md) first.** It has the full flow, each part, the technology and the security in one file.

## What it does

| Customer | Restaurant owner | Rider | Super admin |
|---|---|---|---|
| Search and filter restaurants | Live kitchen board | Go online or offline | Approve restaurants and riders |
| Choose sizes and extras | Accept, reject, prepare, mark ready | Accept or reject delivery requests | Assign or change a rider |
| Saved cart and addresses with a map pin | Add, edit, hide and sell out menu items | Pick up, deliver or report a problem | Suspend and restore accounts |
| Cash on delivery | Opening hours and settings | Share real GPS location | Commission, delivery fee, rider pay |
| Live order tracking with estimated arrival | Sales chart and top items | Earnings and history | Payments, reports, record of admin actions |
| Reviews and notifications | Notifications | Notifications | Notifications |

## Tech stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, PostgreSQL, Prisma 7, Better Auth, Zod, Leaflet with OpenStreetMap, Nodemailer, Vitest and Playwright. No paid service is needed.

## Run it on your computer

You need [Node.js 24](https://nodejs.org) or newer. You do not need to install PostgreSQL, because a local copy comes with `npm install`.

**1. Install and create your settings file**

```bash
npm install
cp .env.example .env
```

**2. Fill in two values in `.env`**

- `BETTER_AUTH_SECRET`: random text. This command makes one:
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- `SEED_PASSWORD`: a password of your choice (8 characters or more) for the sample accounts

**3. Start the database and leave this terminal open**

```bash
npm run db:local
```

**4. In a second terminal, create the tables, add sample data and start the site**

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:3000.

**Next time**, one command starts both the database and the site:

```bash
npm run dev:local
```

### Sample accounts

`npm run db:seed` creates these. They all use the `SEED_PASSWORD` from your `.env`.

| Role | Email | Opens |
|---|---|---|
| Customer | `customer@foodflow.test` | `/` |
| Restaurant owner (Burger House) | `owner@foodflow.test` | `/owner` |
| Rider | `rider@foodflow.test` | `/rider` |
| Second rider | `rider2@foodflow.test` | `/rider` |
| Rider in Rawalpindi | `rider3@foodflow.test` | `/rider` |
| Super admin | `admin@foodflow.test` | `/admin` |

The other restaurants use their web name, for example `asian-bites@foodflow.test`.

### Try a complete order

Use a different browser or a private window for each person, because one browser holds one sign-in.

1. **Customer:** open Burger House, add food, go to checkout and place the order.
2. **Owner:** on `/owner`, press Accept, then Start preparing.
3. **Rider:** on `/rider`, go online and allow location.
4. **Owner:** press Mark ready. The request appears on the rider's screen.
5. **Rider:** accept, then follow the four steps to Confirm delivery.
6. **Customer:** watch the order page update by itself, then leave a review.

Restaurants only take orders during their opening hours. An owner can change these in Settings.

## Turn on emails

When a restaurant accepts an order, the customer gets an email that says the order is being processed. Until you add the settings below, the email is written but not sent. You can read it at `/admin/emails`.

With Gmail:

1. Turn on 2-Step Verification in your Google account, then create an [app password](https://myaccount.google.com/apppasswords).
2. Add this to `.env` with your own values, then restart the site:

```bash
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="you@gmail.com"
SMTP_PASSWORD="the 16-letter app password"
EMAIL_FROM="FoodFlow <you@gmail.com>"
```

3. Sign up as a new customer with a real email address and order something. The sample accounts end in `.test`, and such addresses can never receive email.

## Use Neon instead of the local database

1. Create a free project at [neon.com](https://neon.com) with two databases: one for the site, one for tests.
2. In `.env`, set `DATABASE_URL` to the **pooled** address, `DIRECT_URL` to the direct address (without `-pooler`), and `TEST_DATABASE_URL` to the test database.
3. Run `npm run db:migrate`, then `npm run db:seed`.

The code does not change. Never use your real database as `TEST_DATABASE_URL`, because the tests delete its data.

## Commands

| Command | What it does |
|---|---|
| `npm run dev:local` | Start the local database and the site |
| `npm run dev` | Start only the site |
| `npm run db:local` | Start only the local database |
| `npm run db:migrate` | Create or update the tables |
| `npm run db:seed` | Add sample data. Safe to run again |
| `npm run db:admin` | Create the first admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD` |
| `npm run build`, then `npm start` | Build and run the production version |
| `npm run lint`, `npm run typecheck` | Check the code |
| `npm test` | Unit tests |
| `npm run test:integration` | Service tests on the test database |
| `npm run test:e2e` | Browser tests. Needs Chrome and a fresh build |

The last two need the database to be running.

## How it is organised

```
prisma/              Tables, migrations and sample data
src/app/             Pages, grouped by panel, and a few API addresses
src/components/      Interface pieces
src/lib/             Shared rules: order steps, cart, validation, distance
src/server/          Sign-in, database and services. Runs on the server only
tests/               unit, integration and e2e (browser) tests
docs/COMPLETE-GUIDE.md  The whole project in one file
docs/modules/        What each module does, its rules and test results
docs/learn/          A short lesson and task for each module
```

A click travels like this:

```
Button -> server action -> service (checks role, owner and input) -> PostgreSQL
```

### Order steps

```
PENDING -> ACCEPTED -> PREPARING -> READY_FOR_PICKUP -> PICKED_UP -> OUT_FOR_DELIVERY -> DELIVERED
Other endings: REJECTED, CANCELLED, DELIVERY_FAILED
```

[`src/lib/order-state.ts`](src/lib/order-state.ts) lists every allowed change and who may make it.

## Security

- The server checks the role and the owner of the data on every action. Hiding a button is never the only protection.
- Prices are calculated again from the database. Prices from the browser are not trusted.
- Public sign-up always creates a customer. Other roles need an admin's approval, and admins are created only from the command line.
- Riders see the full address and phone number only after accepting, and only until the job ends.
- A rider's position is visible only to that order's customer and admins, and only during the delivery.
- Two requests at the same moment cannot create two orders or give one order to two riders. The database itself enforces this.
- Secrets stay in `.env`, which Git ignores.

## Put it online (Vercel and Neon)

This project is live at https://food-flow-pk.vercel.app. A push to `main` updates it. These are the steps for a new copy.

1. Push the project to a GitHub repository.
2. Import the repository in Vercel. Add Neon from Vercel's Storage page, for production only. It adds the database addresses itself. Then add `BETTER_AUTH_SECRET` (a new one) and `BETTER_AUTH_URL` (the full `https://` address of the site).
3. Deploy. Vercel runs `vercel-build`, which updates the tables and then builds the site.
4. On your computer, point `.env` at the production database for a moment, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12 characters or more), and run `npm run db:admin`. Then change `.env` back.

Do not run `db:seed` on the production database. See [Module 14](docs/modules/14-deployment.md) for the full checklist.

## Known limits

- **Online payment is off.** Only cash on delivery works. A real provider and its test keys are needed to add online payment.
- **Customers and riders cannot reset a forgotten password** (an admin can make a new one for a restaurant owner), and email addresses are not verified, because only the order email is built. A person could sign up with someone else's address, and that address would get the order email.
- **Orders stay inside one city.** The site does not measure the distance to the customer, so a far corner of the same city is accepted.
- **Photos come from a built-in library.** Owners cannot upload their own yet.
- **Rider GPS needs HTTPS or localhost**, and the rider must keep the page open. Phones usually stop GPS in the browser when the screen is locked.
- **Dispatch runs when an open page refreshes.** If nobody has a rider, restaurant order or admin page open, a waiting order is offered later.
- **Map tiles and routes use free public services** (OpenStreetMap and OSRM). They suit learning and light use, not a busy business. If a route is not available, the site shows no arrival time instead of guessing.
- **`npm audit` reports 4 high warnings** in packages used by the Prisma command-line tool. The fix needs Prisma 8, which Better Auth does not support yet.

## Modules

| # | Module | Status | Lesson |
|---|---|---|---|
| 1 | [Setup and UI](docs/modules/01-setup-and-ui.md) | Done | [Lesson](docs/learn/01-setup-and-ui.md) |
| 2 | [Restaurant browsing](docs/modules/02-restaurant-browsing.md) | Done | [Lesson](docs/learn/02-restaurant-browsing.md) |
| 3 | [Cart and checkout](docs/modules/03-cart-and-checkout.md) | Done | [Lesson](docs/learn/03-cart-and-checkout.md) |
| 4 | [Database](docs/modules/04-database.md) | Done, on local PostgreSQL | [Lesson](docs/learn/04-database.md) |
| 5 | [Sign-in and roles](docs/modules/05-auth-and-roles.md) | Done | [Lesson](docs/learn/05-auth-and-roles.md) |
| 6 | [Order lifecycle](docs/modules/06-order-lifecycle.md) | Done | [Lesson](docs/learn/06-order-lifecycle.md) |
| 7 | [Restaurant panel](docs/modules/07-restaurant-panel.md) | Done | [Lesson](docs/learn/07-restaurant-panel.md) |
| 8 | [Rider panel](docs/modules/08-rider-panel.md) | Done | [Lesson](docs/learn/08-rider-panel.md) |
| 9 | [Dispatch](docs/modules/09-dispatch.md) | Done | [Lesson](docs/learn/09-dispatch.md) |
| 10 | [GPS and live tracking](docs/modules/10-live-tracking.md) | Done, not yet tried on a real phone | [Lesson](docs/learn/10-live-tracking.md) |
| 11 | [Payments](docs/modules/11-payments.md) | Cash done, online payment off | [Lesson](docs/learn/11-payments.md) |
| 12 | [Super admin](docs/modules/12-super-admin.md) | Done | [Lesson](docs/learn/12-super-admin.md) |
| 13 | [Notifications, reviews and testing](docs/modules/13-notifications-and-testing.md) | Done | [Lesson](docs/learn/13-notifications-and-testing.md) |
| 14 | [Deployment](docs/modules/14-deployment.md) | Done, online | [Lesson](docs/learn/14-deployment.md) |
| 15 | [Email](docs/modules/15-email.md) | Built and tested with a test mail server, needs your email account | |

## Credits

Food photos are from Unsplash. See [image credits](docs/image-credits.md). The logo, markers and rider picture were drawn for this project.
