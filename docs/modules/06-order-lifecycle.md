# Module 6: Order lifecycle

**Status:** Done (updated 29 December 2026)

## In simple words

The steps of an order, from placed to delivered, and who may make each step.

## Goal

Create real orders and move them safely from placed to delivered.

## Technology

| Technology | Why it is used here |
|---|---|
| State machine | A fixed list of allowed steps in `src/lib/order-state.ts` |
| Database transaction | The status, history, payment, notification and email are saved together |
| Server Actions | The button calls a server function directly |

## How it works

1. The customer places the order: PENDING
2. The restaurant accepts: ACCEPTED, and the email is written
3. The kitchen works: PREPARING, then READY_FOR_PICKUP
4. The rider takes over: PICKED_UP, OUT_FOR_DELIVERY, DELIVERED
5. Every change goes through one function, `changeStatus`

## Screens

- `/checkout` places the order
- `/orders` and `/orders/[id]`

## Data

- Order, OrderItem, OrderStatusHistory, Payment
- OrderItem copies the name, price and options, so later menu changes never alter old orders

## Server functions

- `placeOrder`, `cancelMyOrder`
- `changeStatus` is the only function that changes a status

## Rules

- PENDING, ACCEPTED, PREPARING, READY_FOR_PICKUP, PICKED_UP, OUT_FOR_DELIVERY, DELIVERED
- Other endings: REJECTED, CANCELLED, DELIVERY_FAILED
- `src/lib/order-state.ts` lists who may make each change
- The status, history, payment, notification and order email are saved together or not at all
- A restaurant delivers only in its own city
- A customer can cancel only before the restaurant accepts

## Security

| Danger | Protection |
|---|---|
| Skipping a step | A step that is not in the list is refused |
| The wrong person changes the order | The list says which role may make each step, and the order must be theirs |
| A double click | One key per checkout, accepted once by the database |
| Two people press at the same time | The change works only if the old status is still there |

Also:

- Every price is calculated again on the server
- A unique key per checkout stops duplicate orders
- Customers can only read their own orders

## Acceptance checklist

- [x] A changed total is refused
- [x] Five requests at the same moment create one order
- [x] Skipped or repeated steps are refused
- [x] An address in the other city is refused
- [x] Another customer's order is not found

## Tests

- `tests/unit/rules.test.ts`
- `tests/integration/orders.test.ts`
- `tests/e2e/order.spec.ts`: double click on Place order

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).
