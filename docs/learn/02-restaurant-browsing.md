# Lesson 2: Restaurant browsing

## What we built

Search, filters, sorting, and a window for choosing sizes and extras.

**Real-world comparison:** a waiter who asks "Which size? Any extra cheese?" before writing down your order.

## 1. Filters live in the web address

When you press "Free delivery", the address becomes `/restaurants?free=1`. If you send that link to a friend, they see the same list.

`src/lib/restaurant-filter.ts` does three jobs:

1. `filterFromParams` reads the address.
2. `filterToParams` writes the address.
3. `filterRestaurants` returns the matching restaurants.

These are **pure functions**: the same input always gives the same output. That makes them easy to test.

## 2. Option groups

| Group | Minimum | Maximum | Meaning |
|---|---|---|---|
| Size | 1 | 1 | You must choose one |
| Extras | 0 | 3 | You may choose up to three |

Two numbers are enough to describe both cases. The Add button stays disabled until every minimum is reached.

## 3. Checked twice

The browser checks the choices to help the customer. The server checks them again in `pricing.ts` to protect the restaurant.

## Practical task

1. Sign in as the owner and open `/owner/menu`.
2. Add an item with an option called "Spice level": choices Mild and Hot, and one required choice.
3. Open the restaurant as a customer. Check that you cannot add the item before choosing.

**Think about it:** why is a shared link better than keeping the filters only in the page's memory?
