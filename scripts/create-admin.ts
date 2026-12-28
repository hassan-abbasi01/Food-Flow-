import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "../src/generated/prisma/client";

/** Creates the first admin from ADMIN_EMAIL and ADMIN_PASSWORD. Admins can never sign up on the site. */
const { DATABASE_URL, ADMIN_PASSWORD } = process.env;
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
if (!DATABASE_URL || !email || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
  throw new Error("Set DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD (12 characters or more) first");
}
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: DATABASE_URL }) });
if (await db.user.findUnique({ where: { email } })) throw new Error("An account with this email already exists");
const password = await hashPassword(ADMIN_PASSWORD);
const id = crypto.randomUUID();
await db.user.create({
  data: { id, email, name: "Admin", role: "ADMIN", emailVerified: true, accounts: { create: { accountId: id, providerId: "credential", password } } },
});
console.log(`Admin ${email} created`);
await db.$disconnect();
