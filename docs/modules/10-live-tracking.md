# Module 10: GPS and live tracking

**Status:** Planned

## Goal

Customers follow the real rider on a map.

## Screens

- `/orders/[id]` live map
- `/rider` location sharing

## Data

- RiderLocation: latitude, longitude, accuracy, time, source (GPS or DEMO)

## API

- Send location (rider)
- Read location for an order (customer)
- Route lookup through our server

## Rules

- Send every 5 to 10 seconds, only during an active delivery
- Arrival time is always called an estimate, and is hidden when no route is available
- DEMO points are always labelled

## Security

- Only that order's customer, its rider and admins can read a location
- Updates are refused after delivery
- The free OSRM service receives coordinates only, no names

## Acceptance checklist

- [ ] A stranger's request returns 404
- [ ] An old location is shown as old
- [ ] If routing fails, the map works and says the estimate is unavailable
- [ ] Refusing location permission shows clear help

## Test results

Not built yet.
