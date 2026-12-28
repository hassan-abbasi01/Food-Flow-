import { run } from "@/server/run";
import { saveLocation } from "@/server/services/riders";
import { requireActor } from "@/server/session";

/** The rider's browser sends its GPS position here. */
export async function POST(request: Request) {
  // Another website must not be able to post with the rider's cookies.
  if (request.headers.get("sec-fetch-site") !== "same-origin") return Response.json({ ok: false, error: "Not allowed" }, { status: 403 });
  const result = await run(async () => saveLocation(await requireActor(), await request.json().catch(() => null)));
  return Response.json(result, { status: result.ok ? 200 : 400 });
}
