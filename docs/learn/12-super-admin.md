# Lesson 12: The super admin panel

## What we built

One place to approve, watch and control the platform.

**Real-world comparison:** the manager's office, with the keys, the price list and a visitor book that nobody can skip.

## 1. Commission

> Commission = food price × percentage ÷ 100

For food worth Rs. 1,000 at 15%, the platform earns Rs. 150. The delivery fee is not included. The amount is saved with the order, so a new percentage changes only new orders.

## 2. The audit record

Every admin change writes a row to `AuditLog`: who, what and when. It is saved in the same transaction, so a change without a record is not possible.

## 3. Suspending someone

1. The account is marked as suspended.
2. All sessions are deleted, so the person is signed out at once.
3. New sign-ins are refused.

A rider with an active delivery cannot be suspended, because a customer is waiting for food.

## Practical task

1. Change the commission to 20% on `/admin/settings`.
2. Place a new order. Compare it with an old order in `npx prisma studio`.
3. Find your change in the record on `/admin/reports`.

**Think about it:** why does the site refuse to suspend an admin?
