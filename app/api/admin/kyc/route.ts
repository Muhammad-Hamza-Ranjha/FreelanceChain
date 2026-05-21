import { ok, publicUser, requireRole } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await requireRole(request, ["admin"]);

  if ("response" in result) {
    return result.response;
  }

  const users = result.auth.db.users
    .filter((user) => user.kycStatus === "PENDING")
    .map(publicUser);

  return ok({ users, total: users.length }, "KYC queue loaded.");
}

