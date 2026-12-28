import { redirect } from "next/navigation";
import { getUser, homeFor } from "@/server/session";

/** After sign-in, sends each role to its own panel. */
export async function GET() {
  const user = await getUser();
  redirect(user ? homeFor[user.role] : "/sign-in");
}
