# Lesson 6: The order lifecycle

## What we built

Real orders that move step by step from placed to delivered.

**Real-world comparison:** a paper ticket in a kitchen. It moves along the rail in one direction, and each person may move it only at their own station.

## 1. A state machine

A **state machine** is a list of states and the allowed moves between them. From `src/lib/order-state.ts`:

```ts
PENDING: { ACCEPTED: ["RESTAURANT_OWNER"], REJECTED: ["RESTAURANT_OWNER"], CANCELLED: ["CUSTOMER", "ADMIN"] },
```

Read it as: a waiting order can be accepted or rejected by the restaurant, or cancelled by the customer or an admin. Anything else is refused.

## 2. Two people press at the same moment

```ts
const { count } = await tx.order.updateMany({ where: { id: orderId, status: from }, data: { status: to } });
if (count === 0) throw changedError();
```

The update works only if the order still has the old status. The first request wins. The second finds nothing to change and gets a message.

## 3. No double orders

The checkout makes one random key. If the customer clicks twice, both requests carry the same key, and the database allows it only once.

## 4. Old orders never change

`OrderItem` copies the name and price. If a burger costs more tomorrow, today's receipt stays correct.

## Practical task

1. Open `src/lib/order-state.ts`.
2. Allow the customer to cancel while the order is `ACCEPTED`: add `"CUSTOMER"` to that list.
3. Run `npm test`. Does a test fail? Read its message.
4. Undo the change.

**Think about it:** `cancelMyOrder` also checks for PENDING. Why would changing only the list not be enough?
