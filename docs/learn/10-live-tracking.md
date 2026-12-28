# Lesson 10: GPS and live tracking

## What we built

A map where the customer follows the real rider.

**Real-world comparison:** a friend who calls every few seconds to say where they are, while you move a pin on a map.

## 1. The journey of one position

```
Phone GPS -> browser -> POST /api/rider/location -> database -> customer's page -> map
```

- The rider's browser sends a position every 6 seconds during a delivery.
- The customer's page refreshes every 6 seconds.

## 2. Estimated arrival

OSRM is a free routing service. It returns the road, its length and the driving time.

> Time left = total time × (distance left ÷ total distance)

If the route takes 10 minutes and half the distance is left, the answer is 5 minutes. It does not know about traffic, so we call it an estimate.

## 3. Being honest

- Old position (over 1 minute): the page shows when the rider was last seen.
- No route: no arrival time. We do not guess.
- The rider blocked GPS: the rider sees how to allow it.

## 4. Privacy

A position is personal data. Only this order's customer and admins can see it, only during the delivery. We keep the latest position, not a history.

## Practical task

1. As the rider, accept an order in Chrome.
2. Press F12, open the three-dot menu, then More tools, then Sensors.
3. Under Location, type a latitude and longitude near the restaurant (33.71, 73.05).
4. Change them a little and watch the customer's map.

**Think about it:** why must the server check who is asking for the position, even if the link is hard to guess?
