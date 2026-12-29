# Module 11: Payments

**Status:** Cash on delivery is done. Online payment is off until a provider is chosen

## In simple words

Customers pay the rider in cash. The code has a place for online payment, but it is off.

## Goal

Cash works completely, and the code is ready for a real online provider.

## Technology

| Technology | Why it is used here |
|---|---|
| PostgreSQL | Every order has one payment record |
| Provider interface | Describes what a payment company must offer, so one can be added later |

## How it works

1. The order starts as COD_PENDING: cash to collect
2. The rider confirms delivery, and it becomes COLLECTED in the same step
3. A cancelled order cancels the payment too

## Screens

- Payment choice on `/checkout`
- `/admin/payments`

## Data

- Cash: COD_PENDING, COLLECTED, FAILED, CANCELLED
- Online, for later: ONLINE_PENDING, PAID, REFUND_PENDING, REFUNDED

## Server functions

- `syncPayment` keeps the payment in step with the order
- `PaymentProvider` describes what a provider must offer
- `POST /api/payments/webhook` answers 503 while no provider exists

## Rules

- Cash becomes COLLECTED in the same step as DELIVERED
- The site never says that an online payment succeeded

## Security

| Danger | Protection |
|---|---|
| A false "paid" message | The payment address answers 503 while no company is connected |
| Card data is stolen | Cards are never typed into or stored on this site |
| Order and payment disagree | Both change in one transaction |
| Decimal mistakes | Money is stored in whole rupees |

Also:

- Card details never reach this server
- A future webhook must check the provider's signature before anything changes

## Acceptance checklist

- [x] The order and its cash status always agree
- [x] Online payment is refused by the server
- [ ] A real provider with test keys

## Tests

- `tests/integration/orders.test.ts` and `delivery.test.ts`
- `tests/e2e/features.spec.ts`: the webhook answers 503

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).
