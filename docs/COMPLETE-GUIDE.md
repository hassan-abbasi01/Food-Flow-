# FoodFlow: the complete guide

Everything about the project in one file: what it is, the full flow, each part, the technology and the security.

Updated: 29 December 2026

**Contents**

1. [What it is](#1-what-it-is)
2. [Who approves what](#2-who-approves-what)
3. [The full order flow](#3-the-full-order-flow)
4. [What happens when something goes wrong](#4-what-happens-when-something-goes-wrong)
5. [How people join](#5-how-people-join)
6. [The four panels](#6-the-four-panels)
7. [Technology](#7-technology)
8. [How one click travels](#8-how-one-click-travels)
9. [Every module, with its technology](#9-every-module-with-its-technology)
10. [The database](#10-the-database)
11. [Security](#11-security)
12. [Run it](#12-run-it)
13. [Try the full flow yourself](#13-try-the-full-flow-yourself)
14. [Where to change things](#14-where-to-change-things)
15. [What is not done yet](#15-what-is-not-done-yet)

## 1. What it is

A food delivery website for **Islamabad and Rawalpindi**. Many restaurants sell on it.

A customer orders food, the restaurant accepts and cooks it, a rider delivers it, and the admin watches everything.

It is **one** project with **one** database and **four** kinds of users.

## 2. Who approves what

There are two kinds of approval. This is the part people mix up.

| Question | Who decides | Page | How often |
|---|---|---|---|
| Can this restaurant join the site? | Admin | `/admin/restaurants` | Once |
| Can this rider join the site? | Admin | `/admin/riders` | Once |
| Will we cook this order? | Restaurant owner | `/owner` | Every order |
| Will I deliver this order? | Rider | `/rider` | Every delivery |

**The admin does not approve orders.** The admin watches, and can choose a rider or stop an order.

## 3. The full order flow

```
CUSTOMER            RESTAURANT           RIDER                ADMIN
   |                    |                   |                    |
Place order ----------> New order           |              sees every step
   |                    |                   |              from here on
   | <-- email -------- Accept              |                    |
   |                    |                   |                    |
"Being prepared" <----- Start preparing     |                    |
   |                    |                   |                    |
   |                    Mark ready -------> Request appears      |
   |                    |                   |                    |
   |                    "Rider is coming" < Accept               |
   |                    |                   |                    |
   |                    Hands over food --> Confirm pickup       |
   |                                        |                    |
Rider on the map <------------------------- Start delivery       |
   |                                        |                    |
Pays cash --------------------------------> Confirm delivery     |
   |                                                             |
Writes a review                                          cash is recorded
```

| Step | Who | Button | Order status | What happens in the system |
|---|---|---|---|---|
| 1 | Customer | Place order | PENDING | The server checks the prices, the address and the opening hours, then saves the order |
| 2 | Restaurant | Accept | ACCEPTED | The customer gets a notification and an email: "Order #... is being processed" |
| 3 | Restaurant | Start preparing | PREPARING | The customer's page changes by itself |
| 4 | Restaurant | Mark ready | READY_FOR_PICKUP | The system asks the nearest free rider |
| 5 | Rider | Accept | READY_FOR_PICKUP | The owner sees the rider's name and plate. The rider now sees the full address |
| 6 | Rider | I am at the restaurant | READY_FOR_PICKUP | The owner is told to hand over the food |
| 7 | Rider | Confirm pickup | PICKED_UP | The customer sees that the rider has the food |
| 8 | Rider | Start delivery | OUT_FOR_DELIVERY | The map shows the road to the customer |
| 9 | Rider | Confirm delivery | DELIVERED | The cash is marked as collected and the rider's pay is added |
| 10 | Customer | Send review | DELIVERED | The restaurant's and the rider's ratings change |

## 4. What happens when something goes wrong

| Problem | What the system does |
|---|---|
| The restaurant cannot take the order | It presses Reject and writes a reason. The customer sees it. Status: REJECTED |
| The customer changes their mind | They can cancel until the restaurant accepts. Status: CANCELLED |
| The rider rejects or does not answer | The next nearest rider is asked. The answer time is 45 seconds, and the admin can change it |
| No rider is free | The admin sees a warning on the dashboard and can choose a rider |
| The rider has the food but cannot deliver it | They write a reason and the admin is told. Status: DELIVERY_FAILED |
| The restaurant or rider has a serious problem | The admin can stop the order or suspend the account |
| The mail server is down | The order goes on. The email is tried again, up to 5 times |
| The rider's GPS stops | The map shows when the rider was last seen, and gives no false arrival time |

## 5. How people join

```
Sign up  ->  always a CUSTOMER
                |
                +-- apply at /partner as a rider ------> admin approves -> /rider opens
                |
                +-- apply at /partner as a restaurant -> admin approves -> /owner opens

Admin adds a restaurant at /admin/restaurants -------> owner's login is made -> /owner opens

Admin: made only with a command on the server, never on the website
```

**Two ways for a restaurant to join.** The owner applies and the admin approves, or the admin adds the restaurant.

When the admin adds one:

1. The admin opens `/admin/restaurants` and presses **Add a restaurant**.
2. The admin fills in the owner's name and email, and the restaurant's details.
3. The system makes a random password and shows it **once**. The admin gives the email and password to the owner.
4. The owner signs in, and changes the password in `/owner/settings`.

If the owner loses the password, the admin presses **New password**. The old one stops working and the owner is signed out everywhere.

## 6. The four panels

### Customer

| Page | What it does |
|---|---|
| `/` | Home, search, cuisines, popular restaurants |
| `/restaurants` | All restaurants, with city, cuisine, rating and free delivery filters |
| `/restaurants/[name]` | Menu, sizes, extras, reviews |
| `/cart`, `/checkout` | Cart, address, note, payment |
| `/orders`, `/orders/[id]` | All orders, and live tracking of one |
| `/account`, `/notifications` | Addresses and messages |
| `/partner` | Apply as a rider or a restaurant |

### Restaurant owner

| Page | What it does |
|---|---|
| `/owner` | Kitchen board: accept, reject, prepare, mark ready |
| `/owner/menu` | Add, edit, hide or sell out items |
| `/owner/orders` | Order history |
| `/owner/analytics` | Sales, top items, reviews |
| `/owner/settings` | City, address, opening hours, free delivery, password |

### Rider

| Page | What it does |
|---|---|
| `/rider` | Go online, accept or reject, deliver |
| `/rider/history` | Jobs and earnings |
| `/rider/profile` | Phone, city, vehicle, plate |

### Super admin

| Page | What it does |
|---|---|
| `/admin` | Live orders, what each restaurant is doing, totals, new applications |
| `/admin/orders` | Who has each order now. Choose a rider or stop an order |
| `/admin/restaurants` | Add a restaurant with its owner's login, approve, reject, suspend, make a new password |
| `/admin/riders` | Approve, reject, suspend |
| `/admin/users` | Find, suspend or restore people |
| `/admin/payments` | Cash to collect and cash collected |
| `/admin/emails` | Every email, and if it was sent |
| `/admin/reports` | Sales, commission, and a record of admin actions |
| `/admin/settings` | Delivery fee, commission, rider pay, answer time |

**What each restaurant is doing.** This table on `/admin` counts orders for today, 7 days or all time. Press a restaurant's name to see its orders.

| Column | Meaning |
|---|---|
| Received | Orders that customers sent to this restaurant |
| Not answered | The restaurant has not accepted or rejected yet |
| Accepted | The restaurant said yes. This includes orders that are now delivered |
| Rejected | The restaurant said no |
| In kitchen | Accepted, and the food is not ready yet |
| Delivered | The customer has the food |
| Food sales | Money for food in delivered orders |

## 7. Technology

| Technology | Version | Its job here | Why it was chosen |
|---|---|---|---|
| Next.js | 16 | Pages and server in one project | No separate backend is needed |
| React | 19 | Builds the screens from small pieces | Next.js is built on it |
| TypeScript | 6 | JavaScript with types | Finds many mistakes before the code runs |
| Tailwind CSS | 4 | Design | Colours and sizes are kept in one place |
| PostgreSQL | 18 | The database | Reliable, with strong rules for money and orders |
| Prisma | 7 | Talks to the database | Safe queries, checked by TypeScript |
| Better Auth | 1.7 | Sign-in | Passwords and sessions are hard to write safely by hand |
| Zod | 4 | Checks all input | One set of rules for the forms and the server |
| Leaflet | 1.9 | Draws the map | Free, no key needed |
| OpenStreetMap | | Map pictures | Free |
| OSRM | | Road route and time | Free |
| Nodemailer | 11 | Sends email | Works with any mail account |
| Vercel | | Runs the live site | Made by the team behind Next.js. A push to GitHub updates the site |
| Neon | | The live PostgreSQL database | Connects to Vercel without copying passwords |
| Vitest | 5 | Tests rules and services | Fast |
| Playwright | 1.66 | Tests in a real Chrome | Presses buttons like a person |

**How pages update by themselves.** The page asks the server for news every few seconds. This is called polling.

| Page | Asks every |
|---|---|
| Rider, while online | 5 seconds |
| Kitchen board | 8 seconds |
| Order tracking | 6 seconds with a rider, 10 without |
| Admin orders | 10 seconds |
| Admin dashboard | 15 seconds |

## 8. How one click travels

Example: the owner presses **Accept**.

```
1. Button           src/components/dashboard/kitchen-board.tsx
2. Server action    src/server/actions.ts               Is this person signed in?
3. Service          src/server/services/restaurants.ts  Is this an owner? Is it their order?
4. Status rule      src/lib/order-state.ts              May PENDING become ACCEPTED?
5. Database         PostgreSQL, one transaction         Status + history + notification + email
6. Answer           The owner's screen refreshes
7. Afterwards       src/server/services/emails.ts       The email is sent
```

A **transaction** means that everything in step 5 is saved together, or nothing is.

### Folders

```
prisma/                Tables, migrations, sample data
src/app/               Pages, one folder for each address
src/components/        Buttons, cards, forms, maps
src/lib/               Shared rules: cities, order steps, cart, input checks
src/server/            Sign-in, database, services. Never sent to the browser
tests/                 unit, integration, e2e (browser)
docs/                  This guide, module pages and lessons
```

## 9. Every module, with its technology

| # | Module | What it does | Main technology | Main file |
|---|---|---|---|---|
| 1 | [Setup and UI](modules/01-setup-and-ui.md) | The look of the site | Tailwind CSS, React | `src/app/globals.css` |
| 2 | [Restaurant browsing](modules/02-restaurant-browsing.md) | Search by city, cuisine or name | Server Components | `src/lib/restaurant-filter.ts` |
| 3 | [Cart and checkout](modules/03-cart-and-checkout.md) | Cart, address with a map pin, order | localStorage, Zod, Leaflet | `src/server/services/pricing.ts` |
| 4 | [Database](modules/04-database.md) | Keeps all data | PostgreSQL, Prisma | `prisma/schema.prisma` |
| 5 | [Sign-in and roles](modules/05-auth-and-roles.md) | Who you are and what you may open | Better Auth | `src/server/session.ts` |
| 6 | [Order lifecycle](modules/06-order-lifecycle.md) | The allowed steps of an order | State machine, transactions | `src/lib/order-state.ts` |
| 7 | [Restaurant panel](modules/07-restaurant-panel.md) | Kitchen, menu, sales | Server Actions, polling | `src/server/services/restaurants.ts` |
| 8 | [Rider panel](modules/08-rider-panel.md) | Accept and deliver | Browser GPS, polling | `src/server/services/riders.ts` |
| 9 | [Dispatch](modules/09-dispatch.md) | Chooses the rider | Distance formula, unique index | `src/server/services/dispatch.ts` |
| 10 | [Live tracking](modules/10-live-tracking.md) | The rider on the map | Leaflet, OpenStreetMap, OSRM | `src/server/services/tracking.ts` |
| 11 | [Payments](modules/11-payments.md) | Cash on delivery | PostgreSQL | `src/server/services/payments.ts` |
| 12 | [Super admin](modules/12-super-admin.md) | Control of the platform | Server Components | `src/server/services/admin.ts` |
| 13 | [Notifications and testing](modules/13-notifications-and-testing.md) | Messages, reviews, tests | Vitest, Playwright | `src/server/services/notifications.ts` |
| 14 | [Deployment](modules/14-deployment.md) | Putting it online | Vercel, Neon | `package.json` (`vercel-build`) |
| 15 | [Email](modules/15-email.md) | Tells the customer that the order is being processed | Nodemailer | `src/server/services/emails.ts` |

### How a rider is chosen

1. Take riders who are approved, online, free, and in the restaurant's city.
2. Skip riders whose page has been silent for 2 minutes.
3. Measure the distance from each rider to the restaurant.
4. Ask the nearest one. If the answer is no, ask the next.

### How the price is calculated

```
item price + chosen extras        x quantity  =  subtotal
subtotal + delivery fee                       =  total the customer pays
subtotal x commission (15%)                   =  platform's share
subtotal - commission                         =  restaurant's share
rider pay                                     =  Rs. 120 for each delivery
```

The delivery fee is Rs. 80, or free if the restaurant offers it. The admin can change these numbers, and old orders keep their old numbers.

## 10. The database

PostgreSQL. On your computer the data is in the `.local-db` folder. To look inside, run `npx prisma studio`.

| Group | Tables |
|---|---|
| People | User, Session, Account, Verification, RateLimit, Address |
| Restaurants | Restaurant, RestaurantStaff, MenuCategory, MenuItem, OptionGroup, Option |
| Cart | Cart, CartItem |
| Orders | Order, OrderItem, OrderStatusHistory, Payment, Review |
| Riders | RiderProfile, RiderAssignment, RiderLocation |
| Platform | Notification, Email, PlatformSettings, AuditLog |

```
User --- Address
  |
  +---- Order ---- OrderItem
          |---- OrderStatusHistory   every step, with its time
          |---- Payment              cash to collect, or collected
          |---- RiderAssignment ---- RiderProfile ---- RiderLocation
          |---- Email
          +---- Review
Restaurant ---- MenuCategory ---- MenuItem ---- OptionGroup ---- Option
```

An order keeps its **own copy** of names, prices and the address. If a menu changes tomorrow, old orders stay correct.

## 11. Security

Main rule: **the server never trusts the browser.** Hiding a button is not protection, so every check is on the server.

| Danger | Protection | Where |
|---|---|---|
| The database is stolen | Passwords are stored as hashes, which cannot be turned back | Better Auth |
| Password guessing | 10 sign-in tries a minute | `src/server/auth.ts` |
| The admin knows an owner's first password | It is random and shown once, and the owner can change it | `admin.ts` |
| Opening another panel | The role is read from the database on every request | `src/server/session.ts` |
| Signing up as an admin | The role cannot be sent in the sign-up form | `src/server/auth.ts` |
| Seeing another person's order | Every search includes the signed-in person's id | `src/server/services` |
| Changing the price in the browser | The total is calculated again on the server | `pricing.ts` |
| Wrong or dangerous input | Zod checks every form on the server | `src/lib/validation.ts` |
| SQL injection | Prisma sends values separately from the query | Prisma |
| Harmful code in names or reviews | Shown as plain text on pages and in emails | React, `emails.ts` |
| A double click makes two orders | One key for each checkout, accepted once | Unique index |
| Two riders take one order | One open job for each order | Unique index |
| Riders collect addresses | The full address shows only after accepting, until the job ends | `riders.ts` |
| Strangers follow a rider | Only that customer and admins see the position, only during delivery | `tracking.ts` |
| Another website acts in your name | The origin of each request is checked | Next.js, Better Auth |
| An admin does something wrong | Each admin action is recorded with name and time | AuditLog |
| Secret keys leak | They are in `.env`, which Git ignores | `.gitignore` |
| A suspended person stays signed in | All their sessions are deleted | `admin.ts` |

## 12. Run it

You need Node.js 24 or newer. The first time:

```bash
npm install
cp .env.example .env       # then fill in BETTER_AUTH_SECRET and SEED_PASSWORD
npm run db:local           # starts the database, leave this terminal open
```

In a second terminal:

```bash
npm run db:migrate         # makes the tables
npm run db:seed            # adds sample data
npm run dev                # starts the site
```

After that, one command is enough: `npm run dev:local`. Then open http://localhost:3000.

### Sample accounts

The password for all of them is `SEED_PASSWORD` in your `.env`.

| Role | Email | Opens |
|---|---|---|
| Customer | `customer@foodflow.test` | `/` |
| Restaurant owner, Islamabad | `owner@foodflow.test` | `/owner` |
| Restaurant owner, Rawalpindi | `pindi-biryani-pot@foodflow.test` | `/owner` |
| Rider, Islamabad | `rider@foodflow.test` | `/rider` |
| Rider, Rawalpindi | `rider3@foodflow.test` | `/rider` |
| Admin | `admin@foodflow.test` | `/admin` |

### Settings in `.env`

| Setting | Needed? | Purpose |
|---|---|---|
| `DATABASE_URL`, `DIRECT_URL` | Yes | Address of the database |
| `BETTER_AUTH_SECRET` | Yes | Protects sign-in. Any random text of 32 or more characters |
| `BETTER_AUTH_URL` | Yes | Address of the site |
| `SEED_PASSWORD` | For sample accounts | Their password |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | For the first real admin | Used by `npm run db:admin` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM` | For real emails | Your mail account. See the [README](../README.md#turn-on-emails) |
| `TEST_DATABASE_URL` | For tests | A separate database. Tests delete its data |

### Check the code

| Command | What it checks |
|---|---|
| `npm run typecheck`, `npm run lint` | Mistakes in the code |
| `npm test` | Small rules |
| `npm run test:integration` | Services with a real database |
| `npm run build`, then `npm run test:e2e` | The whole site in Chrome |

Results on 29 December 2026: 18 unit, 35 integration and 47 browser tests, all passing.

## 13. Try the full flow yourself

Use a different browser or a private window for each person, because one browser holds one sign-in.

1. **Customer:** open Burger House, add food, check out and place the order.
2. **Admin:** open `/admin`. The order is under "With the restaurant".
3. **Owner:** on `/owner`, press **Accept**.
4. **Admin:** open `/admin/emails`. The email is there.
5. **Rider:** on `/rider`, go online and allow location. Nothing shows yet, because the food is not ready.
6. **Owner:** press **Start preparing**, then **Mark ready**.
7. **Rider:** the request appears. Press **Accept** and follow the four steps.
8. **Customer:** watch the order page change by itself, then write a review.

## 14. Where to change things

| I want to change | Where |
|---|---|
| Delivery fee, commission, rider pay | `/admin/settings`, no code |
| Add a city | `src/lib/cities.ts` |
| Colours and text sizes | `src/app/globals.css` |
| Photos on the home page | The list at the top of `src/app/(customer)/page.tsx` |
| Text of the email | `queueAcceptedEmail` in `src/server/services/emails.ts` |
| Steps of an order | `src/lib/order-state.ts` |
| Tables | `prisma/schema.prisma`, then a new migration |

## 15. What is not done yet

- **Real emails** need your mail account. Sending was tested only with a test mail server.
- **Online payment** is off. Only cash works.
- **The live site starts empty.** It is at https://food-flow-pk.vercel.app and needs its first admin and restaurants. See [Module 14](modules/14-deployment.md).
- **Customers and riders cannot reset a forgotten password.** For restaurant owners, the admin can make a new one. Email addresses are not verified.
- **Restaurants deliver only in their own city**, and the distance inside a city is not limited.
- **Owners cannot upload photos.** They choose from a built-in set.
- **The rider must keep the page open.** Phones usually stop GPS when the screen is locked.
- **Riders are chosen, and emails tried again, when someone has a panel open.** With no panel open, this waits.
- **Not tested** in Firefox, Safari, on real phones or with a screen reader.
