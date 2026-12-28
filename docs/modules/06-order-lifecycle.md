# Module 6: Order lifecycle

**Status:** Planned

## Goal

Create real orders and move them safely from placed to delivered.

## Screens

- `/checkout` places the order
- `/orders` history and `/orders/[id]`

## Data

- Order, OrderItem, OrderStatusHistory, Payment
- OrderItem copies the name, price and options at the time of the order

## API

- Create order
- Cancel order
- Read order

## Rules

- PENDING, ACCEPTED, PREPARING, READY_FOR_PICKUP, PICKED_UP, OUT_FOR_DELIVERY, DELIVERED
- Side exits: REJECTED, CANCELLED, DELIVERY_FAILED
- `src/lib/order-state.ts` lists who may make each change
- Each change and its history row are saved in one transaction

## Security

- The server calculates every price again
- A unique key per checkout stops duplicate orders
- Customers can only read their own orders

## Acceptance checklist

- [ ] A changed price in the request has no effect
- [ ] A double click creates one order
- [ ] Invalid status changes are refused
- [ ] Another customer's order returns 404

## Test results

Not built yet.
