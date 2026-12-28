# Lesson 8: The rider panel

## What we built

A phone-first screen with one clear button for each step.

**Real-world comparison:** a delivery slip that shows only the next thing to do.

## 1. One step at a time

| Step | Button | Order status after |
|---|---|---|
| 1 | I am at the restaurant | READY_FOR_PICKUP |
| 2 | Confirm pickup | PICKED_UP |
| 3 | Start delivery | OUT_FOR_DELIVERY |
| 4 | Confirm delivery | DELIVERED |

A rider is outside, maybe in the sun, holding a phone in one hand. Large text and one main button matter more than many features.

## 2. Show only what is needed

Before accepting, the rider sees only the area. After accepting, they see the full address and phone number. After the job, these are hidden again. This is called **data minimisation**.

## 3. Is this my delivery?

```ts
where: { id: assignmentId, status: "ACCEPTED", rider: { userId: actor.id } }
```

The search itself includes the owner. If the job belongs to another rider, the result is "not found".

## Practical task

1. Open `/rider` and press F12. Choose a phone size.
2. Complete one delivery.
3. Open Earnings. Check that the amount equals the rider pay in the admin settings.

**Think about it:** why does the rider see "not found" and not "this belongs to another rider"?
