import { expect, test } from "@playwright/test";
import { openAs } from "./people";

test("damaged cart data in the browser is ignored", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("foodflow-cart-v1", '{"restaurant":{"id":1},"lines":"broken"'));
  await page.goto("/cart");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Go to checkout" })).toHaveCount(0);
});

test("signing out ends the session", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Full name").fill("Omar Tariq");
  await page.getByLabel("Email").fill(`leaving-${Date.now()}@foodflow.test`);
  await page.getByLabel("Password").fill("a-good-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).not.toHaveURL(/sign-up/);
  await page.goto("/account");
  const cookies = await page.context().cookies();
  await page.getByRole("button", { name: "Sign out" }).first().click();
  await expect(page).toHaveURL(/3100\/$/);
  await page.context().addCookies(cookies); // even a copied cookie must stop working
  await page.goto("/account");
  await expect(page).toHaveURL(/sign-in/);
});

test("a rider who blocks location sees how to fix it", async ({ browser }) => {
  const rider = await openAs(browser, "rider2");
  await rider.goto("/rider");
  await rider.getByRole("switch").click();
  await expect(rider.getByText("Location is blocked.")).toBeVisible();
  await rider.getByRole("switch").click();
  await expect(rider.getByRole("heading", { name: "Take a break" })).toBeVisible();
});
