# Module 7: Restaurant panel

**Status:** Planned

## Goal

Owners run their menu and kitchen.

## Screens

- `/owner`, `/owner/menu`, `/owner/orders`, `/owner/analytics`, `/owner/settings`

## Data

- RestaurantStaff links a user to a restaurant
- MenuCategory, MenuItem, option groups

## API

- Menu create, edit, hide
- Accept, reject, prepare, mark ready

## Rules

- Rejecting an order needs a reason
- Items with past orders are hidden, never deleted
- New orders appear by polling

## Security

- Every action checks that the user works at that restaurant

## Acceptance checklist

- [ ] An owner cannot read or edit another restaurant
- [ ] Switching an item off removes it from the customer menu
- [ ] Analytics match the order table

## Test results

Not built yet.
