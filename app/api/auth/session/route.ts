import { ok, requireAuth, sessionFromUser } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  return ok(sessionFromUser(result.auth.user), "Authenticated.");
}

