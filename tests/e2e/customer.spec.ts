import { expect, test } from "@playwright/test";

test("search from the home page, then clear it", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder("Try biryani or pizza").fill("biryani");
  await page.getByRole("button", { name: "Find food" }).click();
  await expect(page).toHaveURL(/q=biryani/);
  await expect(page.getByText("1 restaurant", { exact: true })).toBeVisible();
  await page.getByPlaceholder("Search by restaurant, food or area").fill("nothing like this");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByText("8 restaurants")).toBeVisible();
});

test("add food and reach checkout with the right total", async ({ page }) => {
  await page.goto("/restaurants/burger-house");
  await page.getByRole("button", { name: "Add Zinger Burger" }).click();
  await expect(page.getByRole("link", { name: "Cart, 3 items" })).toBeVisible();
  const cart = page.getByRole("complementary", { name: "Your cart" });
  await cart.getByRole("button", { name: "One more Zinger Burger" }).click();
  await expect(cart.getByText("Rs. 1,880")).toBeVisible();
  await cart.getByRole("link", { name: "Go to checkout" }).click();
  await expect(page.getByText("Rs. 1,880")).toBeVisible();

  const next = page.getByRole("button", { name: "Continue to sample order" });
  await page.getByRole("radio", { name: /Online payment/ }).check();
  await expect(next).toBeDisabled();
  await page.getByRole("radio", { name: /Cash on delivery/ }).check();
  await next.click();
  await expect(page.getByRole("heading", { name: "Your food is on the way" })).toBeVisible();
});

test("searching from the header keeps the cart", async ({ page }) => {
  await page.goto("/restaurants/burger-house");
  await page.getByRole("button", { name: "Add Zinger Burger" }).click();
  await page.getByPlaceholder("Search restaurants").fill("pizza");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/q=pizza/);
  await expect(page.getByRole("link", { name: "Cart, 3 items" })).toBeVisible();
});

test("a second restaurant asks before replacing the cart", async ({ page }) => {
  await page.goto("/restaurants/pizza-palace");
  await page.getByRole("button", { name: "Add Four Cheese Pizza" }).click();
  const dialog = page.getByRole("dialog", { name: "Start a new cart?" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("link", { name: "Cart, 2 items" })).toBeVisible();
  await page.getByRole("button", { name: "Add Four Cheese Pizza" }).click();
  await dialog.getByRole("button", { name: "Start new cart" }).click();
  await expect(page.getByRole("link", { name: "Cart, 1 items" })).toBeVisible();
});

test("a closed restaurant cannot take orders", async ({ page }) => {
  await page.goto("/restaurants/charcoal-street");
  await expect(page.getByRole("button", { name: "Add Iced Tea" })).toBeDisabled();
});

test("mobile cart opens as a sheet", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/restaurants/burger-house");
  await page.getByRole("button", { name: /View cart/ }).click();
  await expect(page.getByRole("dialog", { name: "Your cart" })).toBeVisible();
  await page.waitForTimeout(700); // let the slide-up animation finish
  await page.screenshot({ path: "test-results/screens/cart-sheet-375.png" });
});

test("the simulated rider moves and is labelled as a demo", async ({ page }) => {
  await page.goto("/orders/FF12345");
  await expect(page.getByText("Demo mode: simulated rider")).toBeVisible();
  const marker = page.locator(".leaflet-marker-icon", { has: page.locator(".ff-pin-rider") });
  const before = await marker.getAttribute("style");
  await expect.poll(() => marker.getAttribute("style"), { timeout: 10_000 }).not.toBe(before);
});

test("unknown pages return 404", async ({ page }) => {
  for (const path of ["/orders/NOPE", "/restaurants/nope"]) {
    expect((await page.goto(path))?.status()).toBe(404);
  }
});
