import { fail, ok, publicUser, requireRole } from "@/lib/server/api";
import { saveDb } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const result = await requireRole(request, ["admin"]);

  if ("response" in result) {
    return result.response;
  }

  const body = (await request.json().catch(() => ({}))) as {
    decision?: "approve" | "reject";
    reason?: string;
  };
  const index = result.auth.db.users.findIndex((user) => user.id === params.id);

  if (index < 0) {
    return fail("User not found.", 404);
  }

  result.auth.db.users[index] = {
    ...result.auth.db.users[index],
    kycStatus: body.decision === "reject" ? "REJECTED" : "VERIFIED",
  };
  await saveDb(result.auth.db);

  return ok(
    { user: publicUser(result.auth.db.users[index]), reason: body.reason ?? "" },
    "KYC review saved.",
  );
}

