import { expect, test } from "@playwright/test";
import { openAs } from "./people";

test("a visitor signs up, adds an address on the map and applies as a rider; an admin approves", async ({ page, browser }) => {
  const email = `new-${Date.now()}@foodflow.test`;
  await page.goto("/checkout");
  await expect(page).toHaveURL(/sign-in\?next=%2Fcheckout/);
  await page.getByRole("link", { name: "Create an account" }).click();
  await page.getByLabel("Full name").fill("Danish Raza");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("a-good-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/checkout$/);

  await page.goto("/account");
  await page.getByRole("button", { name: "Add an address" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("House and street").fill("House 5, Street 9");
  await dialog.getByLabel("Area").fill("F-8");
  await dialog.getByLabel("Mobile number").fill("12345");
  await dialog.getByRole("button", { name: "Save address" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("Place the pin on the map.");
  await dialog.locator(".leaflet-container").click();
  await dialog.getByRole("button", { name: "Save address" }).click();
  await expect(dialog.getByRole("alert")).toContainText("Enter a mobile number");
  await dialog.getByLabel("Mobile number").fill("0301 2345678");
  await dialog.getByRole("button", { name: "Save address" }).click();
  await expect(page.getByText("House 5, Street 9, F-8, Islamabad")).toBeVisible();

  await page.goto("/partner");
  await page.locator("#rider").getByLabel("Mobile number").fill("03012345678");
  await page.locator("#rider").getByLabel("Vehicle").fill("Scooter");
  await page.locator("#rider").getByLabel("Plate number").fill("RIA 55");
  await page.getByRole("button", { name: "Apply as a rider" }).click();
  await expect(page.getByRole("heading", { name: "Application received" })).toBeVisible();

  const admin = await openAs(browser, "admin");
  await admin.goto("/admin");
  await admin.getByRole("button", { name: "Approve Danish Raza" }).click();
  await expect(admin.getByRole("button", { name: "Approve Danish Raza" })).toHaveCount(0);
  await page.goto("/rider");
  await expect(page.getByRole("heading", { name: "Hello, Danish" })).toBeVisible();
});

test("an admin adds a restaurant, and its owner signs in and changes the password", async ({ page, browser }) => {
  const email = `owner-${Date.now()}@foodflow.test`;
  const admin = await openAs(browser, "admin");
  await admin.goto("/admin/restaurants");
  await admin.getByRole("button", { name: "Add a restaurant" }).click();
  const dialog = admin.getByRole("dialog");
  await dialog.getByLabel("Owner's name").fill("Bilal Khan");
  await dialog.getByLabel("Owner's email").fill(email);
  await dialog.getByLabel("Restaurant name").fill("Test Tikka House");
  await dialog.getByLabel("Mobile number").fill("0301 2345678");
  await dialog.getByLabel("Short line").fill("Hot tikka every night");
  await dialog.getByLabel("About").fill("A family tikka place");
  await dialog.getByLabel("Cuisines").fill("Grill");
  await dialog.getByLabel("Address").fill("Shop 4, Commercial Market");
  await dialog.getByLabel("Area").fill("Satellite Town");
  await dialog.getByLabel("City").selectOption("Rawalpindi");
  await dialog.locator(".leaflet-container").click();
  await dialog.getByRole("button", { name: "Create restaurant and login" }).click();
  await expect(dialog.getByRole("heading", { name: "Restaurant added" })).toBeVisible();
  const password = (await dialog.locator("dd").nth(1).textContent())!;
  await admin.screenshot({ path: "test-results/screens/admin-restaurant-added.png" });
  await dialog.getByRole("button", { name: "I have saved it" }).click();
  await expect(admin.getByText(password)).toHaveCount(0);
  await expect(admin.getByRole("row", { name: /Test Tikka House/ })).toContainText(email);

  const signIn = async (secret: string) => {
    await page.goto("/sign-in");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(secret);
    await page.getByRole("button", { name: "Sign in" }).click();
  };
  await signIn(password);
  await expect(page).toHaveURL(/\/owner$/);
  await page.goto("/owner/settings");
  await page.getByLabel("Current password").fill("wrong-password");
  await page.getByLabel("New password").fill("my-own-password");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByRole("alert").filter({ hasText: /password/i })).toBeVisible();
  await page.getByLabel("Current password").fill(password);
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Password changed")).toBeVisible();
  await page.context().clearCookies();
  await signIn("my-own-password");
  await expect(page).toHaveURL(/\/owner$/);
});

test("each role is kept out of the other panels", async ({ browser, request }) => {
  const customer = await openAs(browser, "customer");
  for (const path of ["/owner", "/rider", "/admin", "/admin/users"]) {
    await customer.goto(path);
    await expect(customer).toHaveURL(/3100\/$/);
  }
  const owner = await openAs(browser, "owner");
  await owner.goto("/admin/payments");
  await expect(owner).toHaveURL(/\/owner$/);
  for (const path of ["/admin", "/orders", "/owner/menu"]) {
    expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(307);
  }
  expect((await request.post("/api/rider/location", { data: { lat: 1, lng: 1, accuracy: 1 } })).status()).toBe(403);
  expect((await request.post("/api/payments/webhook", { data: {} })).status()).toBe(503);
});

test("nobody can choose their own role when signing up", async ({ request, page, baseURL }) => {
  const email = `sneaky-${Date.now()}@foodflow.test`;
  await request.post("/api/auth/sign-up/email", { headers: { origin: baseURL! }, data: { name: "Sneaky", email, password: "a-good-password", role: "ADMIN" } });
  await page.context().addCookies((await request.storageState()).cookies);
  await page.goto("/admin");
  await expect(page).not.toHaveURL(/admin$/);
});

test("the owner adds an item with sizes, and sells it out", async ({ browser, page }) => {
  const owner = await openAs(browser, "owner");
  await owner.goto("/owner/menu");
  await owner.getByRole("button", { name: "Add item" }).click();
  const form = owner.getByRole("dialog");
  await form.getByLabel("Name", { exact: true }).fill("Loaded Fries");
  await form.getByLabel("Description").fill("Fries with cheese sauce");
  await form.getByLabel("Price in rupees").fill("390");
  await form.getByLabel("Category").fill("Sides");
  await form.getByRole("button", { name: "Add options, like size" }).click();
  await form.getByLabel("Option title").fill("Size");
  await form.getByLabel("Choice 1").first().fill("Regular");
  await form.getByRole("button", { name: "Save item" }).click();
  await expect(form).toHaveCount(0);

  await page.goto("/restaurants/burger-house");
  await page.getByRole("button", { name: "Add Loaded Fries" }).click();
  await expect(page.getByRole("button", { name: "Choose size" })).toBeDisabled();
  await page.getByRole("radio", { name: /Regular/ }).check();
  await page.getByRole("button", { name: "Add for Rs. 390" }).click();
  await expect(page.getByRole("link", { name: "Cart, 1 items" })).toBeVisible();

  await owner.getByRole("listitem").filter({ hasText: "Loaded Fries" }).getByRole("button", { name: "Mark sold out" }).click();
  await expect(owner.getByRole("listitem").filter({ hasText: "Loaded Fries" }).getByText("Sold out", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Add Loaded Fries" })).toHaveCount(0);
});

test("search, filters and shared links agree", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder("Try biryani or pizza").fill("biryani");
  await page.getByRole("button", { name: "Find food" }).click();
  await expect(page.getByText("2 restaurants", { exact: true })).toBeVisible();
  await page.getByLabel("City").selectOption("Rawalpindi");
  await expect(page.getByText("1 restaurant", { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/city=Rawalpindi/);
  await page.getByLabel("City").selectOption("Both cities");
  await page.getByPlaceholder("Search by restaurant, food or area").fill("");
  await page.getByRole("button", { name: "Free delivery" }).click();
  await expect(page).toHaveURL(/free=1/);
  await expect(page.getByText("2 restaurants")).toBeVisible();
  await page.reload();
  await expect(page.getByText("2 restaurants")).toBeVisible();
});

test("a second restaurant asks before replacing the cart, and a closed one takes no orders", async ({ page }) => {
  await page.goto("/restaurants/crispy-coop");
  await page.getByRole("button", { name: "Add French Fries" }).click();
  await page.goto("/restaurants/asian-bites");
  await page.getByRole("button", { name: "Add Iced Tea" }).click();
  await page.getByRole("button", { name: "Keep my cart" }).click();
  await page.getByRole("button", { name: "Add Iced Tea" }).click();
  await page.getByRole("button", { name: "Start new cart" }).click();
  await expect(page.getByRole("complementary", { name: "Your cart" }).getByText("Iced Tea")).toBeVisible();
  await page.goto("/restaurants/charcoal-street");
  await expect(page.getByRole("button", { name: "Add Iced Tea" })).toBeDisabled();
});
