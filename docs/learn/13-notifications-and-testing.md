# Lesson 13: Notifications, reviews and testing

## What we built

Messages for every event, reviews after delivery, and automatic tests.

**Real-world comparison:** before a restaurant opens, the staff serve one full practice dinner. A browser test does the same for a website.

## 1. Three kinds of tests

| Kind | Checks | Speed | Command |
|---|---|---|---|
| Unit | One small rule | Very fast | `npm test` |
| Integration | Services with a real database | Seconds | `npm run test:integration` |
| Browser (e2e) | A person using the site | Minutes | `npm run test:e2e` |

Most rules belong in the fast tests. A few browser tests prove that the parts work together.

## 2. Test the bad cases

Good tests ask what a dishonest or impatient person would do: change a price, click five times, open another person's order, or send a role at sign-up.

## 3. Reviews

A review needs a delivered order that belongs to the customer. We save the sum and the number of ratings: average = sum ÷ number.

## Practical task

1. Open `tests/unit/cart.test.ts`.
2. Add a test: two burgers at Rs. 450 give a subtotal of Rs. 900.
3. Run `npm test`.
4. Change 900 to 901 and read the error message. Then change it back.

**Think about it:** a test that never fails is not useful. How can you be sure that your test can fail?
