import { expect, test } from "@playwright/test";
import { people, stateFile, type Person } from "./people";

const homes: Record<Person, string> = { customer: "/", owner: "/owner", rider: "/rider", rider2: "/rider", admin: "/admin" };

for (const person of Object.keys(people) as Person[]) {
  test(`${person} signs in and lands on the right panel`, async ({ page }) => {
    await page.goto("/sign-in");
    await page.getByLabel("Email").fill(`${person}@foodflow.test`);
    await page.getByLabel("Password").fill("test-password-1");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(new RegExp(`${homes[person]}$`));
    await page.context().storageState({ path: stateFile(person) });
  });
}
