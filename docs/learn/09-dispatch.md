# Lesson 9: Dispatch

## What we built

Automatic offers to the nearest free rider.

**Real-world comparison:** a taxi office that calls the nearest driver, waits a moment, then calls the next one.

## 1. The steps

1. An order becomes ready.
2. Find riders who are approved, online and free.
3. Sort them by distance to the restaurant.
4. Offer the order to the first one for 45 seconds.
5. If they reject it or the time ends, ask the next rider.

## 2. The race problem

Two requests can both see "this order has no rider" and both give it away. This is a **race condition**. Checking first in code is not enough, because both checks happen before either save.

The database solves it:

```sql
CREATE UNIQUE INDEX "one_open_assignment_per_order" ON "RiderAssignment"("orderId")
WHERE "status" IN ('OFFERED', 'ACCEPTED');
```

Only one open row per order can exist. The second save fails, and the code tries another rider.

## 3. Who runs it?

Vercel runs our code only when a request arrives. So the open rider, restaurant and admin pages call `runDispatch` when they refresh.

## Practical task

1. Put both riders online, in two browsers.
2. Make an order ready. One rider gets the request.
3. Reject it. Watch it move to the other rider.
4. As the admin, set the request time to 20 seconds and try again without answering.

**Think about it:** what should happen if every rider rejects the order? Look at the admin screen.
