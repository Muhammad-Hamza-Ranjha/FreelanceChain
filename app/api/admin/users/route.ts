import { ok, publicUser, requireRole } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await requireRole(request, ["admin"]);

  if ("response" in result) {
    return result.response;
  }

  return ok(
    {
      users: result.auth.db.users.map(publicUser),
      total: result.auth.db.users.length,
    },
    "Users loaded.",
  );
}

