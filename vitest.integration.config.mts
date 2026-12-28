import "dotenv/config";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Set TEST_DATABASE_URL in .env");
if (url === process.env.DATABASE_URL || url === process.env.DIRECT_URL) throw new Error("TEST_DATABASE_URL must not be your real database. Tests delete its data.");

const path = (file: string) => fileURLToPath(new URL(file, import.meta.url));
export default defineConfig({
  resolve: { alias: { "@": path("./src"), "server-only": path("./tests/integration/empty.ts") } },
  // Files share one database, so they run one after another.
  test: { include: ["tests/integration/**/*.test.ts"], fileParallelism: false, testTimeout: 30_000, env: { DATABASE_URL: url, ROUTING_URL: "http://127.0.0.1:9" } },
});
