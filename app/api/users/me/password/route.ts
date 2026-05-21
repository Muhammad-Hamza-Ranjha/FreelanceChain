import { fail, ok, requireAuth } from "@/lib/server/api";
import { saveDb } from "@/lib/server/database";
import { hashPassword, verifyPassword } from "@/lib/server/password";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const body = (await request.json().catch(() => ({}))) as {
    currentPassword?: string;
    newPassword?: string;
  };

  if (!(await verifyPassword(String(body.currentPassword ?? ""), result.auth.user.passwordHash))) {
    return fail("Current password is incorrect.", 400);
  }

  if (String(body.newPassword ?? "").length < 8) {
    return fail("New password must be at least 8 characters.", 400);
  }

  const { db, user } = result.auth;
  const index = db.users.findIndex((item) => item.id === user.id);
  db.users[index] = {
    ...db.users[index],
    passwordHash: await hashPassword(String(body.newPassword)),
  };
  await saveDb(db);

  return ok({ updated: true }, "Password updated.");
}

