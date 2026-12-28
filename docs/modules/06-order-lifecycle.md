# Module 6: Order lifecycle

**Status:** Done (28 December 2026)

## Goal

Create real orders and move them safely from placed to delivered.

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
- The status, history, payment and notification are saved together or not at all
- A customer can cancel only before the restaurant accepts

## Security

- Every price is calculated again on the server
- A unique key per checkout stops duplicate orders
- Customers can only read their own orders

## Acceptance checklist

- [x] A changed total is refused
- [x] Five requests at the same moment create one order
- [x] Skipped or repeated steps are refused
- [x] Another customer's order is not found

## Tests

- `tests/unit/rules.test.ts`
- `tests/integration/orders.test.ts`
- `tests/e2e/order.spec.ts`: double click on Place order

Totals for the whole project are in [Module 13](13-notifications-and-testing.md).
