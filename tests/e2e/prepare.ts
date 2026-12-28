import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";

/** Empties the test database, then fills it with the sample data. */
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
await db.$executeRawUnsafe(`TRUNCATE "user", "Restaurant", "AuditLog", "rateLimit", "verification" CASCADE`);
await db.$disconnect();
await import("../../prisma/seed");
