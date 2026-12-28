/*
 * Runs a real PostgreSQL server from node_modules, for development without Neon.
 * Data stays in .local-db/. Usage:
 *   node scripts/local-db.mjs            start and keep running
 *   node scripts/local-db.mjs next dev   start, run a command, then stop
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import net from "node:net";
import EmbeddedPostgres from "embedded-postgres";

const PORT = 5433;
const DATA = "./.local-db";

const isRunning = () =>
  new Promise((resolve) => {
    const socket = net.connect(PORT, "127.0.0.1");
    socket.once("connect", () => (socket.destroy(), resolve(true)));
    socket.once("error", () => resolve(false));
  });

let server = null;
if (await isRunning()) {
  console.log(`Local PostgreSQL is already running on port ${PORT}`);
} else {
  server = new EmbeddedPostgres({
    databaseDir: DATA,
    user: "postgres",
    password: "postgres",
    port: PORT,
    persistent: true,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    postgresFlags: ["-c", "listen_addresses=127.0.0.1"],
    onLog: () => {},
  });
  const firstRun = !existsSync(`${DATA}/PG_VERSION`);
  if (firstRun) await server.initialise();
  await server.start();
  if (firstRun) {
    await server.createDatabase("foodflow_dev");
    await server.createDatabase("foodflow_test");
  }
  console.log(`Local PostgreSQL is ready on port ${PORT}`);
}

async function stop(code = 0) {
  await server?.stop();
  process.exit(code);
}
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());

const command = process.argv.slice(2).join(" ");
if (command) {
  const child = spawn(command, { shell: true, stdio: "inherit" });
  child.on("exit", (code) => stop(code ?? 0));
} else if (server) {
  console.log("Press Ctrl + C to stop it.");
} else {
  process.exit(0);
}
