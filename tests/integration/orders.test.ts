import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { saveSettings } from "@/server/services/admin";
import { getUnauthorisedOrder } from "./unauthorised";
import { cancelMyOrder, placeOrder, reviewOrder } from "@/server/services/orders";
import { advanceOrder, rejectOrder, saveMenuItem, updateMenuItem } from "@/server/services/restaurants";
import { getTrackedOrder } from "@/server/services/tracking";
import { customer, orderInput, person, reset, shop, type Customer, type Shop } from "./helpers";

let s: Shop;
let c: Customer;
beforeEach(async () => {
  await reset();
  [s, c] = [await shop(), await customer()];
});

describe("placing an order", () => {
  it("uses database prices, copies them and starts the payment and history", async () => {
    const { id } = await placeOrder(c.actor, orderInput(s, c));
    const order = await db.order.findUniqueOrThrow({ where: { id }, include: { items: true, payment: true, history: true } });
    expect(order).toMatchObject({ status: "PENDING", subtotal: 2800, deliveryFee: 80, total: 2880, commission: 420 });
    expect(order.items[0]).toMatchObject({ name: "Pizza", unitPrice: 1400, quantity: 2, options: ["Large"] });
    expect(order.payment).toMatchObject({ method: "COD", status: "COD_PENDING", amount: 2880 });
    expect(order.history).toHaveLength(1);
  });

  it("refuses a total that was changed in the browser", async () => {
    await expect(placeOrder(c.actor, { ...orderInput(s, c), expectedTotal: 1 })).rejects.toThrow("price has changed");
    expect(await db.order.count()).toBe(0);
  });

  it("creates one order when the button is pressed five times together", async () => {
    const input = orderInput(s, c);
    const results = await Promise.all(Array.from({ length: 5 }, () => placeOrder(c.actor, input)));
    expect(new Set(results.map((r) => r.id)).size).toBe(1);
    expect(await db.order.count()).toBe(1);
  });

  it("refuses missing choices, sold-out items, closed restaurants and online payment", async () => {
    const input = orderInput(s, c);
    await expect(placeOrder(c.actor, { ...input, lines: [{ ...input.lines[0], optionIds: [] }] })).rejects.toThrow("choices");
    await expect(placeOrder(c.actor, { ...input, method: "ONLINE" })).rejects.toThrow("not available");
    await updateMenuItem(s.owner, s.item.id, { available: false });
    await expect(placeOrder(c.actor, input)).rejects.toThrow("sold out");
    await db.restaurant.update({ where: { id: s.restaurant.id }, data: { acceptingOrders: false } });
    await expect(placeOrder(c.actor, input)).rejects.toThrow("not taking orders");
  });

  it("refuses another person's address and an item from another restaurant", async () => {
    const [other, otherShop] = [await customer(), await shop()];
    await expect(placeOrder(c.actor, { ...orderInput(s, c), addressId: other.address.id })).rejects.toThrow("address");
    await expect(placeOrder(c.actor, { ...orderInput(s, c), restaurantId: otherShop.restaurant.id })).rejects.toThrow("no longer on the menu");
  });

  it("keeps old orders unchanged when prices and commission change later", async () => {
    const { id } = await placeOrder(c.actor, orderInput(s, c));
    await saveMenuItem(s.owner, { id: s.item.id, category: "Main", name: "New name", description: "new text", price: 9999, image: "/images/pizza.jpg", optionGroups: [] });
    await saveSettings(await person("ADMIN"), { commissionPercent: 30, deliveryFee: 200, riderPayout: 1, offerTimeoutSeconds: 45 });
    const order = await db.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
    expect(order).toMatchObject({ total: 2880, commission: 420, riderPayout: 120 });
    expect(order.items[0]).toMatchObject({ name: "Pizza", unitPrice: 1400 });
  });
});

describe("permissions and status changes", () => {
  it("hides an order from strangers and other roles", async () => {
    const { id } = await placeOrder(c.actor, orderInput(s, c));
    expect(await getTrackedOrder(c.actor, id)).not.toBeNull();
    for (const actor of await getUnauthorisedOrder()) expect(await getTrackedOrder(actor, id)).toBeNull();
  });

  it("stops another restaurant and other roles from changing the order", async () => {
    const { id } = await placeOrder(c.actor, orderInput(s, c));
    await expect(advanceOrder((await shop()).owner, id, "PENDING")).rejects.toThrow("not found");
    await expect(advanceOrder(c.actor, id, "PENDING")).rejects.toThrow("permission");
    await expect(updateMenuItem((await shop()).owner, s.item.id, { available: false })).rejects.toThrow("not found");
  });

  it("does not allow skipped or repeated steps", async () => {
    const { id } = await placeOrder(c.actor, orderInput(s, c));
    await expect(advanceOrder(s.owner, id, "PREPARING")).rejects.toThrow("changed by someone else");
    const results = await Promise.allSettled([advanceOrder(s.owner, id, "PENDING"), rejectOrder(s.owner, id, "Too busy now")]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await db.orderStatusHistory.count({ where: { orderId: id } })).toBe(2);
  });

  it("lets the customer cancel only before the restaurant accepts", async () => {
    const first = await placeOrder(c.actor, orderInput(s, c));
    await cancelMyOrder(c.actor, first.id);
    expect((await db.payment.findUniqueOrThrow({ where: { orderId: first.id } })).status).toBe("CANCELLED");
    const second = await placeOrder(c.actor, orderInput(s, c));
    await advanceOrder(s.owner, second.id, "PENDING");
    await expect(cancelMyOrder(c.actor, second.id)).rejects.toThrow("already accepted");
  });

  it("refuses a review before delivery", async () => {
    const { id } = await placeOrder(c.actor, orderInput(s, c));
    await expect(reviewOrder(c.actor, { orderId: id, foodRating: 5, riderRating: 5 })).rejects.toThrow("after it is delivered");
  });
});
