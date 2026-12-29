import type { LatLng } from "./types";

/** The cities we serve. To add one, add it here: every form, filter and check uses this list. */
export const cities = ["Islamabad", "Rawalpindi"] as const;
export type City = (typeof cities)[number];
export const cityNames = cities.join(" and ");

/** Between the two cities, so an empty map shows both. */
export const MAP_CENTRE: LatLng = [33.65, 73.05];
