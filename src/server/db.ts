import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@/generated/prisma/client";

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is missing. Copy .env.example to .env and fill it in.");
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, max: 5, connectionTimeoutMillis: 10_000 }),
    transactionOptions: { maxWait: 8_000, timeout: 15_000 },
  });
}

/** Development reloads code often. Keeping one client avoids opening too many connections. */
const store = globalThis as unknown as { prisma?: PrismaClient };
export const db = store.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") store.prisma = db;

export type Tx = Prisma.TransactionClient;

/** True when PostgreSQL refused a row because of a unique rule. */
export const isDuplicate = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
