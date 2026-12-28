# Lesson 7: The restaurant panel

## What we built

A kitchen board, menu editor, sales chart and settings.

**Real-world comparison:** the kitchen's order rail, the menu card and the cash book in one place.

## 1. New orders appear by themselves

`AutoRefresh` asks the server for new data every 8 seconds. This is called **polling**. It is like a cook looking at the ticket rail every few seconds.

It is simple and works on Vercel. A permanent connection (WebSocket) is faster but needs a server that is always running.

## 2. Whose restaurant is it?

The browser never says which restaurant it owns. `getMyRestaurant` finds it from the signed-in person. So an owner cannot ask for somebody else's data by changing an id.

## 3. Hide, do not delete

Old orders point to menu items. A removed item gets `archived: true`. It leaves the menu, but the history stays complete.

## 4. Server actions

A **server action** is a function that a button calls, but it runs on the server.

```
Accept button -> advanceOrder (actions.ts) -> advanceOrder (services/restaurants.ts) -> database
```

## Practical task

1. As the owner, mark an item as sold out.
2. As a customer, keep the restaurant page open and refresh it. The Add button is gone.
3. In `src/app/owner/page.tsx`, change `seconds={8}` to `3`. Place an order and see how fast it appears.

**Think about it:** what is the cost of refreshing every second when 1,000 restaurants have the page open?
