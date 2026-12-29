import { beforeEach, describe, expect, it } from "vitest";
import { verifyPassword } from "better-auth/crypto";
import { db } from "@/server/db";
import { assignRider, createRestaurant, resetOwnerPassword, setRestaurantStatus, setRiderStatus, setUserSuspended, stopOrder } from "@/server/services/admin";
import { applyAsRestaurant, applyAsRider } from "@/server/services/account";
import { runDispatch } from "@/server/services/dispatch";
import { listNotifications } from "@/server/services/notifications";
import { reviewOrder } from "@/server/services/orders";
import * as riders from "@/server/services/riders";
import { getTrackedOrder } from "@/server/services/tracking";
import { customer, person, readyOrder, reset, rider, shop, type Customer, type Shop } from "./helpers";

const NEAR: [number, number] = [33.721, 73.051];
const FAR: [number, number] = [33.6, 72.9];
let s: Shop;
let c: Customer;
beforeEach(async () => {
  await reset();
  [s, c] = [await shop(), await customer()];
});
const open = (orderId: string) => db.riderAssignment.findFirst({ where: { orderId, status: { in: ["OFFERED", "ACCEPTED"] } } });

describe("dispatch", () => {
  it("offers a ready order to the nearest online rider", async () => {
    await rider(FAR);
    const near = await rider(NEAR);
    await rider(NEAR, { online: false });
    expect((await open(await readyOrder(s, c)))?.riderId).toBe(near.profile.id);
  });

  it("moves a rejected or expired offer to the next rider", async () => {
    const [first, second] = [await rider(NEAR), await rider(FAR)];
    const id = await readyOrder(s, c);
    await riders.rejectOffer(first.actor, (await open(id))!.id);
    const next = (await open(id))!;
    expect(next.riderId).toBe(second.profile.id);
    await runDispatch(new Date(next.expiresAt.getTime() + 1));
    expect(await open(id)).toBeNull();
    await expect(riders.acceptOffer(second.actor, next.id)).rejects.toThrow("expired");
  });

  it("never creates two open offers when dispatch runs many times together", async () => {
    const ids = await Promise.all([readyOrder(s, c), readyOrder(s, c)]);
    await rider(NEAR);
    await rider(FAR);
    await Promise.all(Array.from({ length: 6 }, () => runDispatch()));
    for (const orderId of ids) expect(await db.riderAssignment.count({ where: { orderId, status: "OFFERED" } })).toBe(1);
  });

  it("lets only one rider win when two are assigned at the same moment", async () => {
    const id = await readyOrder(s, c);
    const [a, b, admin] = [await rider(NEAR), await rider(FAR), await person("ADMIN")];
    const results = await Promise.allSettled([assignRider(admin, id, a.profile.id), assignRider(admin, id, b.profile.id)]);
    expect(results.some((r) => r.status === "fulfilled")).toBe(true);
    expect(await db.riderAssignment.count({ where: { orderId: id, status: "ACCEPTED" } })).toBe(1);
  });

  it("refuses an offer that belongs to another rider, and accepts once", async () => {
    const mine = await rider(NEAR);
    const id = await readyOrder(s, c);
    const other = await rider(NEAR);
    const offer = (await open(id))!;
    await expect(riders.acceptOffer(other.actor, offer.id)).rejects.toThrow("expired");
    const twice = await Promise.allSettled([riders.acceptOffer(mine.actor, offer.id), riders.acceptOffer(mine.actor, offer.id)]);
    expect(twice.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  });
});

describe("delivery and tracking", () => {
  async function accepted() {
    const r = await rider(NEAR);
    const orderId = await readyOrder(s, c);
    const { id } = (await open(orderId))!;
    await riders.acceptOffer(r.actor, id);
    return { r, orderId, id };
  }

  it("completes a delivery, collects the cash, pays the rider and takes one review", async () => {
    const { r, orderId, id } = await accepted();
    await expect(riders.confirmPickup(r.actor, id)).rejects.toThrow("at the restaurant");
    await riders.arriveAtRestaurant(r.actor, id);
    await riders.confirmPickup(r.actor, id);
    await expect(riders.confirmDelivery(r.actor, id)).rejects.toThrow();
    await riders.startDelivery(r.actor, id);
    await expect(riders.setOnline(r.actor, false)).rejects.toThrow("Finish your current delivery");
    await riders.confirmDelivery(r.actor, id);

    const order = await db.order.findUniqueOrThrow({ where: { id: orderId }, include: { payment: true, history: { orderBy: { createdAt: "asc" } }, assignments: true } });
    expect(order.status).toBe("DELIVERED");
    expect(order.payment?.status).toBe("COLLECTED");
    expect(order.history.map((h) => h.status)).toEqual(["PENDING", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP", "PICKED_UP", "OUT_FOR_DELIVERY", "DELIVERED"]);
    expect(order.assignments[0]).toMatchObject({ status: "COMPLETED", earnings: 120 });

    const review = { orderId, foodRating: 4, riderRating: 5 };
    const both = await Promise.allSettled([reviewOrder(c.actor, review), reviewOrder(c.actor, review)]);
    expect(both.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect(await db.restaurant.findUnique({ where: { id: s.restaurant.id } })).toMatchObject({ ratingSum: 4, ratingCount: 1 });
    expect((await listNotifications(c.actor)).length).toBeGreaterThanOrEqual(6);
  });

  it("shows the position only during the delivery, and gives no arrival time without a route", async () => {
    const { r, orderId, id } = await accepted();
    await riders.saveLocation(r.actor, { lat: 33.715, lng: 73.045, accuracy: 12 });
    const live = (await getTrackedOrder(c.actor, orderId))!.live!;
    expect(live.position).toEqual([33.715, 73.045]);
    expect(live.etaMinutes).toBeNull(); // the routing service is switched off in tests
    expect(await getTrackedOrder((await customer()).actor, orderId)).toBeNull();

    // A position older than a minute is marked as old.
    await db.riderLocation.updateMany({ data: { recordedAt: new Date(Date.now() - 90_000) } });
    expect((await getTrackedOrder(c.actor, orderId))!.live).toMatchObject({ stale: true, etaMinutes: null });

    await riders.arriveAtRestaurant(r.actor, id);
    await riders.confirmPickup(r.actor, id);
    await riders.startDelivery(r.actor, id);
    await riders.confirmDelivery(r.actor, id);
    expect((await getTrackedOrder(c.actor, orderId))!.live).toBeNull();
  });

  it("refuses locations from offline riders, other roles and with bad numbers", async () => {
    const off = await rider(undefined, { online: false });
    await expect(riders.saveLocation(off.actor, { lat: 1, lng: 1, accuracy: 1 })).rejects.toThrow("Go online");
    await expect(riders.saveLocation(c.actor, { lat: 1, lng: 1, accuracy: 1 })).rejects.toThrow("permission");
    await expect(riders.saveLocation(off.actor, { lat: 999, lng: 1, accuracy: 1 })).rejects.toThrow();
  });

  it("records a failed delivery and stops other riders from touching it", async () => {
    const { r, orderId, id } = await accepted();
    await expect(riders.arriveAtRestaurant((await rider()).actor, id)).rejects.toThrow("not found");
    await riders.arriveAtRestaurant(r.actor, id);
    await riders.confirmPickup(r.actor, id);
    await riders.reportFailure(r.actor, id, "Customer did not answer");
    const order = await db.order.findUniqueOrThrow({ where: { id: orderId }, include: { payment: true } });
    expect([order.status, order.payment?.status]).toEqual(["DELIVERY_FAILED", "FAILED"]);
  });

  it("lets an admin reassign and stop an order, keeping the record", async () => {
    const { orderId } = await accepted();
    const [admin, second] = [await person("ADMIN"), await rider(FAR)];
    await assignRider(admin, orderId, second.profile.id);
    expect((await db.riderAssignment.findMany({ where: { orderId }, orderBy: { offeredAt: "asc" } })).map((a) => a.status)).toEqual(["CANCELLED", "ACCEPTED"]);
    await stopOrder(admin, orderId, "Kitchen problem");
    expect((await db.order.findUniqueOrThrow({ where: { id: orderId } })).status).toBe("CANCELLED");
    expect(await open(orderId)).toBeNull();
    expect(await db.auditLog.count()).toBe(2);
    await expect(stopOrder(c.actor, orderId, "no permission")).rejects.toThrow("permission");
  });
});

describe("two cities", () => {
  it("offers an order only to riders of the restaurant's city, even when another is nearer", async () => {
    const nearButPindi = await rider(NEAR, { city: "Rawalpindi" });
    const orderId = await readyOrder(s, c);
    await runDispatch();
    expect(await open(orderId)).toBeNull();
    const local = await rider(FAR);
    await runDispatch();
    expect((await open(orderId))?.riderId).toBe(local.profile.id);
    expect(await db.riderAssignment.count({ where: { riderId: nearButPindi.profile.id } })).toBe(0);
  });
});

describe("applications and suspension", () => {
  it("changes the role only after an admin approves", async () => {
    const [admin, a, b] = [await person("ADMIN"), await person("CUSTOMER"), await person("CUSTOMER")];
    await applyAsRider(a, { phone: "0300 1234567", city: "Rawalpindi", vehicle: "Bike", plate: "LEA 123" });
    await expect(applyAsRider(a, { phone: "0300 1234567", city: "Rawalpindi", vehicle: "Bike", plate: "LEA 123" })).rejects.toThrow("already sent");
    await expect(applyAsRider(b, { phone: "0300 1234567", city: "Lahore", vehicle: "Bike", plate: "LEA 123" })).rejects.toThrow("only serve");
    await applyAsRestaurant(b, { name: "Noon Cafe", tagline: "Good coffee", about: "A small coffee place", cuisines: "Cafe, Desserts", image: "/images/dessert.jpg", phone: "03001234567", address: "Shop 1, F-11", area: "F-11", city: "Islamabad", lat: 33.68, lng: 72.99 });
    expect((await db.user.findUniqueOrThrow({ where: { id: a.id } })).role).toBe("CUSTOMER");

    const profile = await db.riderProfile.findUniqueOrThrow({ where: { userId: a.id } });
    await expect(setRiderStatus(a, profile.id, "APPROVED")).rejects.toThrow("permission");
    await setRiderStatus(admin, profile.id, "APPROVED");
    const cafe = await db.restaurant.findUniqueOrThrow({ where: { slug: "noon-cafe" } });
    expect(cafe.cuisines).toEqual(["Cafe", "Desserts"]);
    await setRestaurantStatus(admin, cafe.id, "APPROVED");
    const roles = await db.user.findMany({ where: { id: { in: [a.id, b.id] } }, orderBy: { createdAt: "asc" } });
    expect(roles.map((u) => u.role)).toEqual(["RIDER", "RESTAURANT_OWNER"]);
  });

  it("signs a suspended person out and protects admins", async () => {
    const admin = await person("ADMIN");
    await db.session.create({ data: { userId: c.actor.id, token: "t", expiresAt: new Date(Date.now() + 1e6) } });
    await setUserSuspended(admin, c.actor.id, true);
    expect(await db.session.count()).toBe(0);
    await expect(setUserSuspended(admin, admin.id, true)).rejects.toThrow("Admin accounts");
  });
});

describe("an admin adds a restaurant", () => {
  const input = { ownerName: "Bilal Khan", ownerEmail: " Bilal@Example.com ", name: "Noon Cafe", tagline: "Good coffee", about: "A small coffee place", cuisines: "Cafe", image: "/images/dessert.jpg", phone: "03001234567", address: "Shop 1, F-11", area: "F-11", city: "Islamabad", lat: 33.68, lng: 72.99 };
  const works = async (email: string, password: string) =>
    verifyPassword({ hash: (await db.account.findFirstOrThrow({ where: { user: { email } } })).password!, password });

  it("makes a working owner account and an open restaurant", async () => {
    const admin = await person("ADMIN");
    const login = await createRestaurant(admin, input);
    expect(login.email).toBe("bilal@example.com");
    expect(await works(login.email, login.password)).toBe(true);
    const cafe = await db.restaurant.findUniqueOrThrow({ where: { slug: "noon-cafe" }, include: { staff: { include: { user: true } } } });
    expect(cafe.status).toBe("APPROVED");
    expect(cafe.staff[0].user).toMatchObject({ role: "RESTAURANT_OWNER", name: "Bilal Khan" });
    expect(JSON.stringify(await db.auditLog.findMany())).not.toContain(login.password);
    await expect(createRestaurant(admin, { ...input, name: "Other" })).rejects.toThrow("already exists");
    expect(await db.restaurant.count({ where: { name: "Other" } })).toBe(0);
  });

  it("replaces a lost password and signs the owner out", async () => {
    const admin = await person("ADMIN");
    const first = await createRestaurant(admin, input);
    const cafe = await db.restaurant.findUniqueOrThrow({ where: { slug: "noon-cafe" }, include: { staff: true } });
    await db.session.create({ data: { userId: cafe.staff[0].userId, token: "owner", expiresAt: new Date(Date.now() + 1e6) } });
    const second = await resetOwnerPassword(admin, cafe.id);
    expect(await works(first.email, first.password)).toBe(false);
    expect(await works(first.email, second.password)).toBe(true);
    expect(await db.session.count({ where: { userId: cafe.staff[0].userId } })).toBe(0);
  });

  it("refuses everyone else", async () => {
    await expect(createRestaurant(s.owner, input)).rejects.toThrow("permission");
    await expect(resetOwnerPassword(s.owner, s.restaurant.id)).rejects.toThrow("permission");
    await expect(createRestaurant(c.actor, input)).rejects.toThrow("permission");
  });
});
