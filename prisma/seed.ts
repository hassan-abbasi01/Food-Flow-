import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "../src/generated/prisma/client";
import type { Role } from "../src/generated/prisma/enums";
import { optionGroups, restaurants } from "./seed-data";

/** Fills a development database with sample data. Safe to run more than once. */
const connectionString = process.env.DATABASE_URL;
const password = process.env.SEED_PASSWORD;
if (!connectionString) throw new Error("DATABASE_URL is missing in .env");
if (!password || password.length < 8) throw new Error("Set SEED_PASSWORD in .env (8 characters or more)");
if (process.env.NODE_ENV === "production" || process.env.VERCEL) throw new Error("Sample accounts must not be created in production");

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
const hash = await hashPassword(password);

async function user(email: string, name: string, role: Role) {
  const saved = await db.user.upsert({ where: { email }, create: { email, name, role, emailVerified: true }, update: {} });
  if (!(await db.account.count({ where: { userId: saved.id } }))) {
    await db.account.create({ data: { userId: saved.id, accountId: saved.id, providerId: "credential", password: hash } });
  }
  return saved;
}

await user("admin@foodflow.test", "Farah Siddiqui", "ADMIN");
const customer = await user("customer@foodflow.test", "Ayesha Malik", "CUSTOMER");
const reviewers = [await user("sana@foodflow.test", "Sana Rauf", "CUSTOMER"), await user("bilal@foodflow.test", "Bilal Anwar", "CUSTOMER"), await user("hina@foodflow.test", "Hina Karim", "CUSTOMER")];

if (!(await db.address.count({ where: { userId: customer.id } }))) {
  await db.address.create({ data: { userId: customer.id, label: "Home", line: "House 123, Street 10", area: "G-9", city: "Islamabad", phone: "+923001234567", lat: 33.6921, lng: 73.0317 } });
}

const riders = [];
for (const [email, name, plate] of [["rider@foodflow.test", "Ahmed Khan", "ISB 4821"], ["rider2@foodflow.test", "Kashif Mehmood", "ISB 7734"]]) {
  const { id: userId } = await user(email, name, "RIDER");
  riders.push(await db.riderProfile.upsert({ where: { userId }, create: { userId, phone: "+923007654321", city: "Islamabad", vehicle: "70cc motorbike", plate, status: "APPROVED" }, update: {} }));
}

// A rider for the other city. Riders only get orders from restaurants in their own city.
const pindiRider = await user("rider3@foodflow.test", "Usman Tariq", "RIDER");
await db.riderProfile.upsert({ where: { userId: pindiRider.id }, create: { userId: pindiRider.id, phone: "+923007654322", city: "Rawalpindi", vehicle: "125cc motorbike", plate: "RIP 2290", status: "APPROVED" }, update: {} });

for (const { menu, ...data } of restaurants) {
  if (await db.restaurant.findUnique({ where: { slug: data.slug } })) continue;
  const owner = await user(data.slug === "burger-house" ? "owner@foodflow.test" : `${data.slug}@foodflow.test`, `${data.name} Manager`, "RESTAURANT_OWNER");
  const categories = [...new Set(menu.map((item) => item.category))];
  await db.restaurant.create({
    data: {
      ...data,
      phone: "+923009876543",
      address: `Main Markaz, ${data.area}, ${data.city}`,
      status: "APPROVED",
      staff: { create: { userId: owner.id } },
      categories: {
        create: categories.map((name, sortOrder) => ({
          name,
          sortOrder,
          items: {
            create: menu.filter((item) => item.category === name).map((item, i) => ({
              name: item.name, description: item.description, price: item.price, image: item.image, available: item.available,
              sortOrder: i,
              optionGroups: {
                create: optionGroups.filter((g) => g.match.test(item.name)).map((g, j) => ({
                  name: g.name, minChoices: g.minChoices, maxChoices: g.maxChoices, sortOrder: j,
                  options: { create: g.options.map(([optionName, price], k) => ({ name: optionName, price, sortOrder: k })) },
                })),
              },
            })),
          },
        })),
      },
    },
  });
}

// A week of finished sample orders, so charts, ratings and reports are not empty.
if (!(await db.order.count())) {
  const comments = ["Arrived hot and packed with care.", "Great taste. The portion was generous too.", "Our regular Friday order."];
  const all = await db.restaurant.findMany({ include: { categories: { include: { items: true } } }, orderBy: { createdAt: "asc" } });
  let n = 0;
  for (let daysAgo = 6; daysAgo >= 1; daysAgo--) {
    for (const [r, restaurant] of all.entries()) {
      for (let i = 0; i < (r === 0 ? 3 : 1); i++) {
        const items = restaurant.categories.flatMap((c) => c.items);
        const item = items[n % items.length];
        const quantity = (n % 3) + 1;
        const person = reviewers[n % reviewers.length];
        const rider = riders[n % riders.length];
        const at = (minutes: number) => new Date(Date.now() - daysAgo * 86_400_000 - i * 3_600_000 + minutes * 60_000);
        const subtotal = item.price * quantity;
        const deliveryFee = restaurant.freeDelivery ? 0 : 80;
        const foodRating = n % 4 === 1 ? 4 : 5;
        await db.order.create({
          data: {
            customerId: person.id, restaurantId: restaurant.id, status: "DELIVERED", subtotal, deliveryFee, total: subtotal + deliveryFee,
            commission: Math.round(subtotal * 0.15), riderPayout: 120, customerName: person.name, phone: "+923001112223", addressLine: "House 7, Street 4", area: "F-8", city: "Islamabad",
            lat: 33.71, lng: 73.04, idempotencyKey: crypto.randomUUID(), createdAt: at(0), deliveredAt: at(38),
            items: { create: { menuItemId: item.id, name: item.name, unitPrice: item.price, quantity } },
            history: { create: (["PENDING", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP", "PICKED_UP", "OUT_FOR_DELIVERY", "DELIVERED"] as const).map((status, s) => ({ status, createdAt: at(s * 6) })) },
            payment: { create: { method: "COD", status: "COLLECTED", amount: subtotal + deliveryFee, collectedAt: at(38) } },
            assignments: { create: { riderId: rider.id, status: "COMPLETED", offeredAt: at(18), expiresAt: at(19), respondedAt: at(18), arrivedAt: at(22), finishedAt: at(38), earnings: 120 } },
            ...(n % 2 === 0 && { review: { create: { customerId: person.id, restaurantId: restaurant.id, riderId: rider.id, foodRating, riderRating: 5, comment: comments[n % comments.length], createdAt: at(60) } } }),
          },
        });
        if (n % 2 === 0) {
          await db.restaurant.update({ where: { id: restaurant.id }, data: { ratingSum: { increment: foodRating }, ratingCount: { increment: 1 } } });
          await db.riderProfile.update({ where: { id: rider.id }, data: { ratingSum: { increment: 5 }, ratingCount: { increment: 1 } } });
        }
        n++;
      }
    }
  }
}

console.log(`Ready: ${await db.restaurant.count()} restaurants, ${await db.user.count()} users, ${await db.order.count()} orders`);
await db.$disconnect();
