import { expect, test } from "@playwright/test";
import { openAs, type Person } from "./people";

const pages: [Person | null, string[]][] = [
  [null, ["/", "/restaurants", "/restaurants/burger-house", "/cart", "/sign-in", "/sign-up", "/partner"]],
  ["customer", ["/checkout", "/orders", "/account", "/notifications", "/partner"]],
  ["owner", ["/owner", "/owner/menu", "/owner/orders", "/owner/analytics", "/owner/settings"]],
  ["rider2", ["/rider", "/rider/history", "/rider/profile"]],
  ["admin", ["/admin", "/admin?period=all", "/admin/orders?view=all", "/admin/restaurants", "/admin/riders", "/admin/users", "/admin/payments", "/admin/emails", "/admin/reports", "/admin/settings"]],
];

for (const [person, paths] of pages) {
  for (const path of paths) {
    test(`${person ?? "visitor"} ${path} fits every screen without errors`, async ({ browser }) => {
      const page = person ? await openAs(browser, person) : await browser.newPage();
      const errors: string[] = [];
      page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
      page.on("pageerror", (error) => errors.push(error.message));
      for (const width of [375, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await expect(page.locator("h1")).toHaveCount(1);
        expect(new URL(page.url()).pathname).toBe(path.split("?")[0]);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `sideways scroll at ${width}px`).toBeLessThanOrEqual(0);
        if (width !== 768) await page.screenshot({ path: `test-results/screens/${person ?? "visitor"}${path.replace(/[/?=]/g, "_")}-${width}.png`, fullPage: true });
      }
      const broken = await page.evaluate(() => [...document.images].filter((img) => img.complete && img.currentSrc && !img.naturalWidth).map((img) => img.src));
      expect(broken).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test("unknown pages, restaurants and orders return 404", async ({ browser }) => {
  const page = await openAs(browser, "customer");
  for (const path of ["/nope", "/restaurants/nope", "/orders/nope"]) expect((await page.goto(path))?.status(), path).toBe(404);
});
