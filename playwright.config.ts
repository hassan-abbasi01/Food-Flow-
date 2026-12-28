import "dotenv/config";
import { defineConfig } from "@playwright/test";

const port = 3100;
const database = process.env.TEST_DATABASE_URL;
if (!database || database === process.env.DATABASE_URL) throw new Error("Set a separate TEST_DATABASE_URL in .env. These tests delete its data.");

/** Tests the production build with the Chrome that is already installed. Run "npm run build" first. */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 12_000 },
  use: { baseURL: `http://localhost:${port}`, channel: "chrome", actionTimeout: 10_000, trace: "retain-on-failure" },
  projects: [
    { name: "setup", testMatch: "setup.ts" },
    { name: "tests", testMatch: "*.spec.ts", dependencies: ["setup"] },
  ],
  webServer: {
    command: `npx tsx tests/e2e/prepare.ts && npm start -- -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    env: {
      DATABASE_URL: database,
      BETTER_AUTH_URL: `http://localhost:${port}`,
      BETTER_AUTH_SECRET: "only-for-automated-tests-0123456789",
      SEED_PASSWORD: "test-password-1",
      // Tests use a small local stand-in, not the free public routing service.
      ROUTING_URL: "http://127.0.0.1:3199",
    },
  },
});
