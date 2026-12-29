"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import type { OrderStatus } from "@/lib/types";
import type { AddressInput, MenuItemInput, PlaceOrderInput, RestaurantSettingsInput } from "@/lib/validation";
import { run } from "./run";
import * as account from "./services/account";
import * as admin from "./services/admin";
import { sendQueuedEmails } from "./services/emails";
import { markAllRead } from "./services/notifications";
import * as orders from "./services/orders";
import * as restaurants from "./services/restaurants";
import * as riders from "./services/riders";
import { getUser, requireActor, type Actor } from "./session";

/*
 * Functions the browser may call. TypeScript types disappear when the app runs, so ids are
 * checked here, and every service checks the role, the ownership and the rest of the input.
 */
const id = z.string().min(1).max(40);

/** Runs a change as the signed-in person, then refreshes the data on their screen. */
const change = <T>(work: (actor: Actor) => Promise<T>) =>
  run(async () => {
    const data = await work(await requireActor());
    refresh();
    return data;
  });

// Cart and customer
export async function quoteCart(restaurantId: string, lines: unknown) {
  return run(() => account.quoteCart(id.parse(restaurantId), lines));
}
export async function saveCart(restaurantId: string | null, lines: unknown) {
  return run(async () => {
    const user = await getUser();
    if (user?.role === "CUSTOMER") await account.saveCart(user, id.nullable().parse(restaurantId), lines);
  });
}
export async function saveAddress(input: AddressInput, addressId?: string) {
  return change(async (actor) => (await account.saveAddress(actor, input, id.optional().parse(addressId))).id);
}
export async function deleteAddress(addressId: string) {
  return change((actor) => account.deleteAddress(actor, id.parse(addressId)));
}
export async function placeOrder(input: PlaceOrderInput) {
  return run(async () => orders.placeOrder(await requireActor(), input));
}
export async function cancelMyOrder(orderId: string) {
  return change((actor) => orders.cancelMyOrder(actor, id.parse(orderId)));
}
export async function reviewOrder(input: unknown) {
  return change((actor) => orders.reviewOrder(actor, input));
}
export async function applyAsRider(input: unknown) {
  return change((actor) => account.applyAsRider(actor, input));
}
export async function applyAsRestaurant(input: unknown) {
  return change((actor) => account.applyAsRestaurant(actor, input));
}
export async function readNotifications() {
  return change((actor) => markAllRead(actor));
}

// Restaurant owner
export async function advanceOrder(orderId: string, from: OrderStatus) {
  // The owner does not wait for the mail server.
  if (from === "PENDING") after(() => sendQueuedEmails());
  return change((actor) => restaurants.advanceOrder(actor, id.parse(orderId), from));
}
export async function rejectOrder(orderId: string, reason: string) {
  return change((actor) => restaurants.rejectOrder(actor, id.parse(orderId), reason));
}
export async function saveMenuItem(input: MenuItemInput) {
  return change((actor) => restaurants.saveMenuItem(actor, input));
}
export async function setItemAvailable(itemId: string, available: boolean) {
  return change((actor) => restaurants.updateMenuItem(actor, id.parse(itemId), { available: z.boolean().parse(available) }));
}
export async function removeMenuItem(itemId: string) {
  return change((actor) => restaurants.updateMenuItem(actor, id.parse(itemId), { archived: true }));
}
export async function saveRestaurantSettings(input: RestaurantSettingsInput) {
  return change((actor) => restaurants.saveRestaurantSettings(actor, input));
}

// Rider
export async function setOnline(online: boolean) {
  return change((actor) => riders.setOnline(actor, z.boolean().parse(online)));
}
const riderSteps = {
  accept: riders.acceptOffer,
  reject: riders.rejectOffer,
  arrive: riders.arriveAtRestaurant,
  pickup: riders.confirmPickup,
  start: riders.startDelivery,
  deliver: riders.confirmDelivery,
};
export async function riderStep(step: keyof typeof riderSteps, assignmentId: string) {
  return change((actor) => riderSteps[z.enum(["accept", "reject", "arrive", "pickup", "start", "deliver"]).parse(step)](actor, id.parse(assignmentId)));
}
export async function reportFailure(assignmentId: string, reason: string) {
  return change((actor) => riders.reportFailure(actor, id.parse(assignmentId), reason));
}
export async function updateRiderProfile(input: unknown) {
  return change((actor) => account.updateRiderProfile(actor, input));
}

// Admin
const decision = z.enum(["APPROVED", "REJECTED", "SUSPENDED"]);
export type Decision = z.infer<typeof decision>;
export async function setRestaurantStatus(restaurantId: string, status: Decision) {
  return change((actor) => admin.setRestaurantStatus(actor, id.parse(restaurantId), decision.parse(status)));
}
export async function createRestaurant(input: unknown) {
  return change((actor) => admin.createRestaurant(actor, input));
}
export async function resetOwnerPassword(restaurantId: string) {
  return change((actor) => admin.resetOwnerPassword(actor, id.parse(restaurantId)));
}
export async function setRiderStatus(riderId: string, status: Decision) {
  return change((actor) => admin.setRiderStatus(actor, id.parse(riderId), decision.parse(status)));
}
export async function setUserSuspended(userId: string, suspended: boolean) {
  return change((actor) => admin.setUserSuspended(actor, id.parse(userId), z.boolean().parse(suspended)));
}
export async function assignRider(orderId: string, riderId: string) {
  return change((actor) => admin.assignRider(actor, id.parse(orderId), id.parse(riderId)));
}
export async function stopOrder(orderId: string, reason: string) {
  return change((actor) => admin.stopOrder(actor, id.parse(orderId), reason));
}
export async function savePlatformSettings(input: unknown) {
  return change((actor) => admin.saveSettings(actor, input));
}
