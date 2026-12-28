import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Role } from "@/generated/prisma/enums";
import { auth } from "./auth";
import { db } from "./db";
import { AppError } from "./errors";

/** The person making a request. Every service function receives one and checks it. */
export type Actor = { id: string; role: Role };

/** Reads the role from the database each time, so a role change works at once. */
export const getUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, suspended: true },
  });
  return user && !user.suspended ? user : null;
});

export const homeFor: Record<Role, string> = {
  CUSTOMER: "/",
  RESTAURANT_OWNER: "/owner",
  RIDER: "/rider",
  ADMIN: "/admin",
};

/** For pages: sends visitors to sign in, and other roles to their own panel. */
export async function requirePageRole(path: string, ...roles: Role[]) {
  const user = await getUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(path)}`);
  if (roles.length > 0 && !roles.includes(user.role)) redirect(homeFor[user.role]);
  return user;
}

/** For server actions and API routes. */
export async function requireActor(): Promise<Actor> {
  const user = await getUser();
  if (!user) throw new AppError("Please sign in first.");
  return user;
}

/** For services. The panel link being hidden is not security; this check is. */
export function requireRole(actor: Actor, role: Role) {
  if (actor.role !== role) throw new AppError("You do not have permission to do this.");
}
