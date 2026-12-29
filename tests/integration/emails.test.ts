import { createServer, type Server } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/server/db";
import { listEmails, sendQueuedEmails } from "@/server/services/emails";
import { placeOrder } from "@/server/services/orders";
import { advanceOrder, rejectOrder } from "@/server/services/restaurants";
import { customer, orderInput, person, reset, shop, type Customer, type Shop } from "./helpers";

/** A tiny mail server that keeps what it receives. */
const inbox: string[] = [];
let server: Server | null = null;
async function startMailServer() {
  server = createServer((socket) => {
    let message: string | null = null;
    socket.write("220 test\r\n");
    socket.on("data", (chunk) => {
      const text = chunk.toString();
      if (message !== null) {
        message += text;
        if (!message.endsWith("\r\n.\r\n")) return;
        inbox.push(message);
        message = null;
        return socket.write("250 saved\r\n");
      }
      if (text.startsWith("DATA")) message = "";
      socket.write(text.startsWith("DATA") ? "354 go\r\n" : text.startsWith("QUIT") ? "221 bye\r\n" : "250 ok\r\n");
    });
    socket.on("error", () => {});
  });
  await new Promise<void>((resolve) => server!.listen(0, "127.0.0.1", resolve));
  vi.stubEnv("SMTP_PORT", String((server.address() as { port: number }).port));
}

let s: Shop;
let c: Customer;
let orderId: string;
beforeEach(async () => {
  await reset();
  inbox.length = 0;
  vi.stubEnv("SMTP_HOST", "127.0.0.1");
  vi.stubEnv("SMTP_PORT", "9"); // nothing listens here
  vi.stubEnv("SMTP_USER", "");
  vi.stubEnv("EMAIL_FROM", "FoodFlow <orders@example.com>");
  [s, c] = [await shop(), await customer()];
  await db.user.update({ where: { id: c.actor.id }, data: { email: "real@example.com" } });
  orderId = (await placeOrder(c.actor, orderInput(s, c))).id;
});
afterEach(() => {
  vi.unstubAllEnvs();
  server?.close();
  server = null;
});
const saved = () => db.email.findFirstOrThrow({ where: { orderId } });

describe("the order email", () => {
  it("is written when the restaurant accepts, not before and not on rejection", async () => {
    expect(await db.email.count()).toBe(0);
    const other = await placeOrder(c.actor, orderInput(s, c));
    await rejectOrder(s.owner, other.id, "Too busy now");
    expect(await db.email.count()).toBe(0);
    await advanceOrder(s.owner, orderId, "PENDING");
    expect(await saved()).toMatchObject({ to: "real@example.com", status: "QUEUED" });
    expect((await saved()).body).toContain("being processed");
  });

  it("is sent once, even when several runs start together", async () => {
    await startMailServer();
    await db.order.update({ where: { id: orderId }, data: { customerName: "<b>Eve</b>" } });
    await advanceOrder(s.owner, orderId, "PENDING");
    await Promise.all([sendQueuedEmails(), sendQueuedEmails(), sendQueuedEmails()]);
    await sendQueuedEmails();
    expect(inbox).toHaveLength(1);
    expect(inbox[0]).toContain("To: real@example.com");
    expect(inbox[0]).toContain("&lt;b&gt;Eve");
    expect(await saved()).toMatchObject({ status: "SENT", attempts: 1 });
  });

  it("waits and tries again when the mail server is down, and the order still goes on", async () => {
    await advanceOrder(s.owner, orderId, "PENDING");
    await sendQueuedEmails();
    expect(await saved()).toMatchObject({ status: "QUEUED", attempts: 1 });
    expect((await db.order.findUniqueOrThrow({ where: { id: orderId } })).status).toBe("ACCEPTED");
    await startMailServer();
    await sendQueuedEmails(); // too early
    expect(inbox).toHaveLength(0);
    await sendQueuedEmails(new Date(Date.now() + 5 * 60_000));
    expect(await saved()).toMatchObject({ status: "SENT", attempts: 2 });
  });

  it("drops old emails and never tries sample addresses", async () => {
    await startMailServer();
    await advanceOrder(s.owner, orderId, "PENDING");
    await db.email.updateMany({ data: { to: "customer@foodflow.test" } });
    await sendQueuedEmails();
    expect((await saved()).status).toBe("FAILED");
    await db.email.updateMany({ data: { status: "QUEUED", to: "real@example.com", createdAt: new Date(Date.now() - 3 * 60 * 60_000) } });
    await sendQueuedEmails();
    expect(await saved()).toMatchObject({ status: "FAILED", error: "Not sent in time" });
    expect(inbox).toHaveLength(0);
  });

  it("is visible to admins only", async () => {
    await advanceOrder(s.owner, orderId, "PENDING");
    expect(await listEmails(await person("ADMIN"))).toHaveLength(1);
    await expect(listEmails(c.actor)).rejects.toThrow("permission");
  });
});
