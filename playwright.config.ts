import { defineConfig } from "@playwright/test";

const port = 3100;

/** Tests the production build with the Chrome that is already installed. Run "npm run build" first. */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 2,
  use: { baseURL: `http://localhost:${port}`, channel: "chrome", actionTimeout: 8_000, trace: "retain-on-failure" },
  webServer: { command: `npm start -- -p ${port}`, url: `http://localhost:${port}`, reuseExistingServer: false },
});
