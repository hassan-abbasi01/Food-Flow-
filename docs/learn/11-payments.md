# Lesson 11: Payments

## What we built

Cash on delivery from start to finish, and a safe place for online payment later.

**Real-world comparison:** the rider's cash bag. The office writes "paid" only when the food is handed over and the money is received.

## 1. Cash follows the order

| Order | Payment |
|---|---|
| Placed | COD_PENDING |
| Delivered | COLLECTED |
| Cancelled or rejected | CANCELLED |
| Delivery failed | FAILED |

`syncPayment` runs in the same transaction as the order status, so the two can never disagree.

## 2. How online payment works

1. The customer goes to the provider's own page and pays there.
2. The provider sends our server a message, called a **webhook**.
3. We check its signature. Only then is the order paid.

Returning to our site is not proof of payment, because anyone can open that address.

## 3. An adapter

`PaymentProvider` in `payments.ts` is a list of functions a provider must have. It is like a wall socket: any plug with the right shape fits.

No provider is connected, so `getPaymentProvider` returns `null` and online payment stays off. We do not pretend that it works.

## Practical task

1. Complete one order and leave another waiting.
2. Open `/admin/payments` and find both.
3. Read `src/app/api/payments/webhook/route.ts`. Explain in one sentence why it answers 503.

**Think about it:** why should card numbers never be saved in our database?
