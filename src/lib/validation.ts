import { z } from "zod";
import { MAX_QUANTITY } from "./cart";
import { cities, cityNames } from "./cities";
import { photos } from "./photos";

/** The same rules run in the browser forms and, more importantly, on the server. */

const text = (label: string, min: number, max: number) =>
  z.string().trim().min(min, `${label} is too short`).max(max, `${label} is too long`);
const id = z.string().min(1).max(40);
const phone = z
  .string()
  .transform((value) => value.replace(/[\s-]/g, "").replace(/^0/, "+92"))
  .pipe(z.string().regex(/^\+923\d{9}$/, "Enter a mobile number like 0300 1234567"));
const lat = z.coerce.number().min(-90).max(90);
const lng = z.coerce.number().min(-180).max(180);
const money = z.coerce.number().int("Use whole rupees").min(0).max(1_000_000);
const photo = z.enum(photos);
const city = z.enum(cities, `We only serve ${cityNames}`);
const minute = z.number().int().min(0).max(2880);

export const addressSchema = z.object({
  label: text("Label", 1, 30),
  line: text("Address", 5, 160),
  area: text("Area", 2, 60),
  city,
  phone,
  lat,
  lng,
});

export const cartLinesSchema = z
  .array(z.object({ itemId: id, quantity: z.number().int().min(1).max(MAX_QUANTITY), optionIds: z.array(id).max(30) }))
  .max(50);

export const placeOrderSchema = z.object({
  restaurantId: id,
  addressId: id,
  note: z.string().trim().max(200).default(""),
  method: z.enum(["COD", "ONLINE"]),
  lines: cartLinesSchema.min(1, "Your cart is empty"),
  /** What the customer saw. If the real total differs, we stop and tell them. */
  expectedTotal: z.number().int(),
  idempotencyKey: z.uuid(),
});

export const reasonSchema = text("Reason", 3, 200);

export const reviewSchema = z.object({
  orderId: id,
  foodRating: z.coerce.number().int().min(1, "Choose a food rating").max(5),
  riderRating: z.coerce.number().int().min(1, "Choose a rider rating").max(5),
  comment: z.string().trim().max(500).default(""),
});

export const riderSchema = z.object({
  phone,
  city,
  vehicle: text("Vehicle", 2, 60),
  plate: text("Plate number", 3, 20),
});

const restaurantFields = {
  name: text("Name", 2, 60),
  tagline: text("Short line", 5, 80),
  about: text("About", 10, 500),
  cuisines: z
    .string()
    .transform((value) => [...new Set(value.split(",").map((c) => c.trim()).filter(Boolean))])
    .pipe(z.array(z.string().max(30)).min(1, "Add at least one cuisine").max(5, "Use up to 5 cuisines")),
  image: photo,
  phone,
  address: text("Address", 5, 160),
  area: text("Area", 2, 60),
  city,
  lat,
  lng,
};
export const restaurantApplicationSchema = z.object(restaurantFields);
/** An admin adds the restaurant and makes the owner's account together. */
export const newRestaurantSchema = z.object({
  ...restaurantFields,
  ownerName: text("Owner's name", 2, 60),
  ownerEmail: z.string().trim().toLowerCase().max(120).pipe(z.email("Enter a real email address")),
});
export const restaurantSettingsSchema = z.object({
  ...restaurantFields,
  opensAt: minute.max(1439),
  closesAt: minute,
  prepMinutes: z.coerce.number().int().min(5).max(120),
  freeDelivery: z.boolean(),
  acceptingOrders: z.boolean(),
});

const option = z.object({ name: text("Choice name", 1, 40), price: money });
const optionGroup = z
  .object({
    name: text("Option title", 1, 40),
    minChoices: z.number().int().min(0),
    maxChoices: z.number().int().min(1),
    options: z.array(option).min(1, "Add at least one choice").max(15),
  })
  .refine((g) => g.minChoices <= g.maxChoices && g.maxChoices <= g.options.length, "Check the number of choices allowed");

export const menuItemSchema = z.object({
  id: id.optional(),
  category: text("Category", 2, 40),
  name: text("Name", 2, 60),
  description: text("Description", 3, 200),
  price: money.min(1, "Enter a price"),
  image: photo,
  optionGroups: z.array(optionGroup).max(6),
});

export const locationSchema = z.object({ lat, lng, accuracy: z.number().min(0).max(100_000) });

export const settingsSchema = z.object({
  commissionPercent: z.coerce.number().int().min(0).max(50),
  deliveryFee: money.max(2000),
  riderPayout: money.max(2000),
  offerTimeoutSeconds: z.coerce.number().int().min(20).max(300),
});

export type AddressInput = z.input<typeof addressSchema>;
export type PlaceOrderInput = z.input<typeof placeOrderSchema>;
export type MenuItemInput = z.input<typeof menuItemSchema>;
export type RestaurantSettingsInput = z.input<typeof restaurantSettingsSchema>;
