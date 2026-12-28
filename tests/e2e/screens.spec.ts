import { expect, test } from "@playwright/test";

const pages = {
  home: "/",
  restaurants: "/restaurants",
  menu: "/restaurants/burger-house",
  cart: "/cart",
  checkout: "/checkout",
  tracking: "/orders/FF12345",
  rider: "/rider",
  owner: "/owner",
  admin: "/admin",
};
const widths = [375, 768, 1440];

for (const [name, path] of Object.entries(pages)) {
  test(`${name} fits every screen size without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    page.on("pageerror", (error) => errors.push(error.message));

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.locator("h1")).toHaveCount(1);
      if (["tracking", "rider"].includes(name)) await expect(page.locator(".ff-pin-rider")).toBeVisible();

      // Scroll once so lazy images load, then check that none are broken.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((done) => setTimeout(done, 60));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState("networkidle");
      const broken = await page.evaluate(() =>
        [...document.images].filter((img) => img.complete && !img.naturalWidth && img.offsetParent).map((img) => img.src),
      );
      expect(broken).toEqual([]);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `sideways scroll at ${width}px`).toBeLessThanOrEqual(0);
      await page.screenshot({ path: `test-results/screens/${name}-${width}.png`, fullPage: true });
    }
    expect(errors).toEqual([]);
  });
}
