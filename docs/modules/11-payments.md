# Module 11: Payments

**Status:** Planned

## Goal

Cash on delivery works completely, and online payment is ready for a real provider.

## Screens

- Payment choice in `/checkout`
- Cash status in `/admin`

## Data

- Payment status: COD_PENDING, COLLECTED, FAILED, REFUND_PENDING, REFUNDED, CANCELLED

## API

- `PaymentProvider` interface
- Webhook route, switched off until a provider exists

## Rules

- Cash becomes COLLECTED in the same transaction as DELIVERED
- Online payment stays off without real sandbox keys
- An online payment is only trusted after a verified webhook

## Security

- Card details never reach our server
- Webhook signatures are checked and repeated events are ignored

## Acceptance checklist

- [ ] Delivery and collection never disagree
- [ ] No code path can mark an online payment as paid without a provider

## Test results

Not built yet.
