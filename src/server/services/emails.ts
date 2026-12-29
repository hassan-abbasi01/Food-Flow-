import "server-only";
import nodemailer from "nodemailer";
import { orderCode } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import { db, type Tx } from "../db";
import { requireRole, type Actor } from "../session";

const MAX_ATTEMPTS = 5;
/** News about an order is useless after this long, so an old email is dropped, not sent late. */
const TOO_OLD_MS = 2 * 60 * 60_000;

export const emailReady = () => Boolean(process.env.SMTP_HOST && process.env.EMAIL_FROM);

/**
 * Saves the "your order is being processed" email. Pass the open transaction, so the order and
 * its email are saved together. Sending happens later: a slow mail server must not slow the kitchen.
 */
export async function queueAcceptedEmail(tx: Tx, orderId: string) {
  const order = await tx.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { items: true, restaurant: { select: { name: true } }, customer: { select: { email: true } } },
  });
  const code = orderCode(order.number);
  const body = [
    `Hello ${order.customerName},`,
    `${order.restaurant.name} accepted your order #${code}. It is being processed now.`,
    order.items.map((item) => `${item.quantity} x ${item.name}${item.options.length ? ` (${item.options.join(", ")})` : ""}`).join("\n"),
    `Total: ${formatMoney(order.total)}, cash on delivery`,
    `Follow your order: ${process.env.BETTER_AUTH_URL}/orders/${order.id}`,
    "FoodFlow",
  ].join("\n\n");
  await tx.email.create({ data: { orderId, kind: "ACCEPTED", to: order.customer.email, subject: `Order #${code} is being processed`, body } });
}

/** Names come from users, so they must never be read as HTML. */
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function transport() {
  const host = process.env.SMTP_HOST!;
  const port = Number(process.env.SMTP_PORT || 587);
  const local = host === "127.0.0.1" || host === "localhost";
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: !local, // never send the password or the email without encryption
    ...(process.env.SMTP_USER && { auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } }),
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

/**
 * Sends waiting emails. It runs after an order is accepted, and again when a kitchen or admin page
 * refreshes, so an email that failed is tried again. Two runs together cannot send one twice.
 */
export async function sendQueuedEmails(now = new Date()) {
  await db.email.updateMany({
    where: { status: "QUEUED", createdAt: { lt: new Date(now.getTime() - TOO_OLD_MS) } },
    data: { status: "FAILED", error: "Not sent in time" },
  });
  if (!emailReady()) return;

  const waiting = await db.email.findMany({ where: { status: "QUEUED", nextTryAt: { lte: now } }, orderBy: { createdAt: "asc" }, take: 10 });
  if (waiting.length === 0) return;
  const mail = transport();
  for (const email of waiting) {
    const attempts = email.attempts + 1;
    // Claim it first. "attempts" has changed if another run was faster.
    const { count } = await db.email.updateMany({
      where: { id: email.id, status: "QUEUED", attempts: email.attempts },
      data: { attempts, nextTryAt: new Date(now.getTime() + 2 ** attempts * 60_000) },
    });
    if (count === 0) continue;
    try {
      // Sample accounts use .test, an ending that can never receive email.
      if (email.to.endsWith(".test")) throw new Error("Sample account: this address cannot receive email");
      await mail.sendMail({
        from: process.env.EMAIL_FROM,
        to: { name: "", address: email.to },
        subject: email.subject,
        text: email.body,
        html: `<div style="font:16px/1.6 Arial,sans-serif;color:#080808;white-space:pre-line">${escape(email.body)}</div>`,
      });
      await db.email.update({ where: { id: email.id }, data: { status: "SENT", sentAt: new Date(), error: "" } });
    } catch (error) {
      const final = attempts >= MAX_ATTEMPTS || email.to.endsWith(".test");
      await db.email.update({ where: { id: email.id }, data: { status: final ? "FAILED" : "QUEUED", error: (error as Error).message.slice(0, 200) } });
    }
  }
  mail.close();
}

export async function listEmails(actor: Actor) {
  requireRole(actor, "ADMIN");
  return db.email.findMany({ include: { order: { select: { id: true, number: true } } }, orderBy: { createdAt: "desc" }, take: 100 });
}
