import "server-only";
import { db, type Tx } from "../db";
import type { Actor } from "../session";

type Message = { title: string; body: string; href: string };

/** Always pass the open transaction, so the event and its message are saved together. */
export async function notify(tx: Tx, userIds: string[], message: Message) {
  if (userIds.length) await tx.notification.createMany({ data: userIds.map((userId) => ({ userId, ...message })) });
}

export const listNotifications = (actor: Actor) =>
  db.notification.findMany({ where: { userId: actor.id }, orderBy: { createdAt: "desc" }, take: 50 });

export const countUnread = (actor: Actor) => db.notification.count({ where: { userId: actor.id, readAt: null } });

export async function markAllRead(actor: Actor) {
  await db.notification.updateMany({ where: { userId: actor.id, readAt: null }, data: { readAt: new Date() } });
}
