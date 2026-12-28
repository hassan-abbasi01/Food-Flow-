import type { Browser, BrowserContextOptions } from "@playwright/test";

export const people = { customer: "customer", owner: "owner", rider: "rider", rider2: "rider2", admin: "admin" } as const;
export type Person = keyof typeof people;
export const stateFile = (person: Person) => `test-results/.auth/${person}.json`;

/** Opens a page that is already signed in as this person. */
export async function openAs(browser: Browser, person: Person, options: BrowserContextOptions = {}) {
  const context = await browser.newContext({ storageState: stateFile(person), ...options });
  return context.newPage();
}
