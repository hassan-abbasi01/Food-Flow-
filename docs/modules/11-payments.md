# Module 11: Payments

**Status:** Cash on delivery is done. Online payment is off until a provider is chosen

## Goal

Cash works completely, and the code is ready for a real online provider.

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
