import { fail, ok, publicUser, requireAuth } from "@/lib/server/api";
import { saveDb } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  if (result.auth.user.role !== "admin" && result.auth.user.id !== params.id) {
    return fail("You do not have permission to view this user.", 403);
  }

  const user = result.auth.db.users.find((item) => item.id === params.id);

  if (!user) {
    return fail("User not found.", 404);
  }

  return ok(publicUser(user), "User loaded.");
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  if (result.auth.user.role !== "admin" && result.auth.user.id !== params.id) {
    return fail("You do not have permission to update this user.", 403);
  }

  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    kycStatus?: "PENDING" | "VERIFIED" | "REJECTED";
    fraudScore?: number;
  };
  const { db } = result.auth;
  const index = db.users.findIndex((item) => item.id === params.id);

  if (index < 0) {
    return fail("User not found.", 404);
  }

  db.users[index] = {
    ...db.users[index],
    name: body.name ?? db.users[index].name,
    kycStatus: body.kycStatus ?? db.users[index].kycStatus,
    fraudScore:
      typeof body.fraudScore === "number" ? body.fraudScore : db.users[index].fraudScore,
  };
  await saveDb(db);

  return ok(publicUser(db.users[index]), "User updated.");
}

