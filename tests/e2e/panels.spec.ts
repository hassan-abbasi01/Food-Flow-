import { expect, test } from "@playwright/test";

test("owner moves an order across the kitchen board", async ({ page }) => {
  await page.goto("/owner");
  const ticket = (column: string) => page.getByRole("region", { name: column }).getByText("#FF12351");
  await page.getByRole("button", { name: "Accept" }).first().click();
  await expect(ticket("Preparing")).toBeVisible();
  await page.getByRole("region", { name: "Preparing" }).getByRole("button", { name: "Mark ready" }).first().click();
  await expect(ticket("Ready for pickup")).toBeVisible();
});

test("chart values can be read with the keyboard", async ({ page }) => {
  await page.goto("/owner");
  const chart = page.getByRole("group", { name: /Daily sales in rupees/ });
  await chart.focus();
  await expect(chart.getByRole("status")).toContainText("Rs. 19,400 Sun");
  await page.keyboard.press("ArrowLeft");
  await expect(chart.getByRole("status")).toContainText("Rs. 22,300 Sat");
});

test("rider goes offline, online, and finishes a delivery", async ({ page }) => {
  await page.goto("/rider");
  await page.getByRole("switch").click();
  await expect(page.getByRole("heading", { name: "Take a break" })).toBeVisible();
  await page.getByRole("switch").click();
  await page.getByRole("button", { name: "Confirm delivery" }).click();
  await page.getByRole("button", { name: "Replay the delivery" }).click();
  for (const name of ["I am at the restaurant", "Confirm pickup", "Start delivery", "Confirm delivery"]) {
    await page.getByRole("button", { name }).click();
  }
  await expect(page.getByRole("heading", { name: "Delivery finished" })).toBeVisible();
});

test("admin approves an application", async ({ page }) => {
  await page.goto("/admin");
  await page.getByRole("button", { name: "Approve Saffron Kitchen" }).click();
  await expect(page.getByRole("button", { name: "Approve Saffron Kitchen" })).toHaveCount(0);
  await expect(page.getByText("Demo: Saffron Kitchen approved")).toBeVisible();
});
