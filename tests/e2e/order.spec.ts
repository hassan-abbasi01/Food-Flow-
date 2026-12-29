import { createServer, type Server } from "node:http";
import { expect, test, type Page } from "@playwright/test";
import { openAs } from "./people";

/** Stand-in for the routing service: a straight road at 25 km/h between the stops. */
let routing: Server;
test.beforeAll(() => {
  routing = createServer((request, response) => {
    const stops = request.url!.match(/driving\/([^?]+)/)![1].split(";").map((p) => p.split(",").map(Number));
    const metres = stops.slice(1).reduce((sum, [lng, lat], i) => sum + Math.hypot((lng - stops[i][0]) * 92_500, (lat - stops[i][1]) * 111_195), 0);
    response.end(JSON.stringify({ routes: [{ geometry: { coordinates: stops }, distance: metres, duration: metres / 6.94 }] }));
  }).listen(3199, "127.0.0.1");
});
test.afterAll(() => void routing.close());

const press = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).first().click();

test("one order goes from the customer to the kitchen, the rider and back", async ({ browser }) => {
  test.setTimeout(150_000);
  const customer = await openAs(browser, "customer");
  const owner = await openAs(browser, "owner");
  const rider = await openAs(browser, "rider", { geolocation: { latitude: 33.722, longitude: 73.055 }, permissions: ["geolocation"], viewport: { width: 375, height: 812 } });
  const admin = await openAs(browser, "admin");

  // Customer: choose food with extras, then order.
  await customer.goto("/restaurants/burger-house");
  await press(customer, "Add Classic Burger");
  await customer.getByRole("checkbox", { name: /Extra cheese/ }).check();
  await press(customer, /Add for Rs. 510/);
  await press(customer, "Add French Fries");
  await customer.reload(); // the cart must survive a refresh
  await expect(customer.getByRole("link", { name: "Cart, 2 items" })).toBeVisible();
  await customer.getByRole("complementary", { name: "Your cart" }).getByRole("link", { name: "Go to checkout" }).click();
  await expect(customer).toHaveURL(/checkout$/);
  await expect(customer.locator("dd", { hasText: "Rs. 840" })).toBeVisible();
  await customer.getByLabel("Note for the rider (optional)").fill("Black gate");
  await customer.getByRole("button", { name: "Place order" }).dblclick();
  await expect(customer.getByRole("heading", { name: "Waiting for the restaurant" })).toBeVisible();
  const code = (await customer.getByText(/Order #FF\d+/).textContent())!.match(/FF\d+/)![0];

  // Kitchen
  await owner.goto("/owner");
  await expect(owner.getByText(`#${code}`, { exact: true })).toHaveCount(1);
  await expect(owner.getByText("Extra cheese")).toBeVisible();
  await press(owner, "Accept");
  await press(owner, "Start preparing");
  await expect(customer.getByRole("heading", { name: "Your food is being prepared" })).toBeVisible();

  // Rider goes online first, then the food becomes ready.
  await rider.goto("/rider");
  await rider.getByRole("switch").click();
  await expect(rider.getByText("Your location is being shared")).toBeVisible();
  await press(owner, "Mark ready");
  await expect(rider.getByRole("heading", { name: "Earn Rs. 120" })).toBeVisible();
  await expect(rider.getByText("House 123")).toHaveCount(0); // no full address before accepting
  await rider.screenshot({ path: "test-results/screens/rider-offer-375.png", fullPage: true });
  await press(rider, "Accept");
  await expect(rider.getByRole("heading", { name: "Ride to the restaurant" })).toBeVisible();
  await expect(owner.getByText(/Ahmed Khan, ISB 4821 is coming/)).toBeVisible();

  await press(rider, "I am at the restaurant");
  await press(rider, "Confirm pickup");
  await press(rider, "Start delivery");
  await expect(rider.getByRole("heading", { name: "Ride to the customer" })).toBeVisible();
  await expect(rider.getByText("Black gate")).toBeVisible();

  // The customer sees the rider move, without touching the page.
  await expect(customer.getByRole("heading", { name: "Your food is on the way" })).toBeVisible();
  await expect(customer.getByText("Estimated arrival")).toBeVisible({ timeout: 25_000 });
  const marker = customer.locator(".leaflet-marker-icon", { has: customer.locator(".ff-pin-rider") });
  const before = await marker.getAttribute("style");
  await customer.screenshot({ path: "test-results/screens/tracking-live-1280.png", fullPage: true });
  await rider.screenshot({ path: "test-results/screens/rider-active-375.png", fullPage: true });
  await rider.context().setGeolocation({ latitude: 33.708, longitude: 73.044 });
  await expect.poll(() => marker.getAttribute("style"), { timeout: 30_000 }).not.toBe(before);

  // The email was written when the restaurant accepted.
  await admin.goto("/admin/emails");
  await expect(admin.getByRole("row", { name: new RegExp(code) })).toContainText("customer@foodflow.test");

  // The admin can go from a restaurant to its orders.
  await admin.goto("/admin");
  await admin.getByRole("link", { name: "Burger House" }).click();
  await expect(admin.getByRole("heading", { name: "Orders of Burger House" })).toBeVisible();
  await expect(admin.getByRole("row", { name: new RegExp(code) })).toBeVisible();

  // Admin sees it, then the rider finishes and the cash is recorded.
  await admin.goto("/admin/orders");
  await expect(admin.getByRole("row", { name: new RegExp(code) })).toContainText("Ahmed Khan");
  rider.once("dialog", (dialog) => void dialog.accept());
  await press(rider, "Confirm delivery");
  await expect(rider.getByRole("heading", { name: "Waiting for an order" })).toBeVisible();
  await admin.goto("/admin/payments");
  await expect(admin.getByRole("row", { name: new RegExp(code) })).toContainText("Cash collected");
  await rider.goto("/rider/history");
  await expect(rider.getByText(`#${code}`)).toBeVisible();

  // Review
  await expect(customer.getByRole("heading", { name: "Delivered. Enjoy your meal" })).toBeVisible();
  await customer.getByRole("group", { name: "How was the food?" }).getByText("5").click();
  await customer.getByRole("group", { name: "How was the rider?" }).getByText("4").click();
  await press(customer, "Send review");
  await expect(customer.getByText("Food 5 of 5, rider 4 of 5.")).toBeVisible();
  await customer.goto("/notifications");
  await expect(customer.getByText("Your order was delivered.").first()).toBeVisible();
});
