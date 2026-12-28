# Lesson 5: Sign-in and roles

## What we built

Accounts, four roles, and applications for riders and restaurants.

**Real-world comparison:** a hotel. Reception checks who you are (authentication). Your key card opens only your own room (authorization).

## 1. Two different questions

| Question | Name | Code |
|---|---|---|
| Who are you? | Authentication | Better Auth, `src/server/auth.ts` |
| May you do this? | Authorization | `requireRole` in `src/server/session.ts` |

## 2. What happens when you sign in

1. You send an email and password.
2. Better Auth compares the password with a **hash**. A hash is a scrambled form that cannot be turned back into the password.
3. A session is saved in the database, and your browser gets a cookie.
4. On each request, the cookie tells the server who you are.

## 3. Hiding a link is not security

```ts
export function requireRole(actor: Actor, role: Role) {
  if (actor.role !== role) throw new AppError("You do not have permission to do this.");
}
```

`actor` is the person making the request. Every service runs a check like this, because anyone can send a request without using our buttons.

## 4. Nobody chooses their own role

In `auth.ts`, the role has `input: false`. If someone adds `role: "ADMIN"` to the sign-up request, it is ignored.

## Practical task

1. Sign in as `customer@foodflow.test`.
2. Type `/admin` in the address bar. What happens?
3. Create a new account and apply as a rider on `/partner`.
4. Approve it as the admin, in another browser. Open `/rider` with the new account.

**Think about it:** why is the role read from the database each time, instead of being saved in the cookie?
