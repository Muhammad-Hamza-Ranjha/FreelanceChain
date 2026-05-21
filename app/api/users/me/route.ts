import { fail, ok, publicUser, requireAuth, sessionFromUser } from "@/lib/server/api";
import { saveDb } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  return ok(publicUser(result.auth.user), "Profile loaded.");
}

export async function PUT(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const body = (await request.json().catch(() => ({}))) as {
    fullName?: string;
    name?: string;
    bio?: string;
    skills?: string[] | string;
  };
  const name = String(body.fullName ?? body.name ?? "").trim();

  if (!name) {
    return fail("Full name is required.", 400);
  }

  const { db, user } = result.auth;
  const index = db.users.findIndex((item) => item.id === user.id);

  if (index < 0) {
    return fail("Account not found.", 404);
  }

  const skills = Array.isArray(body.skills)
    ? body.skills
    : String(body.skills ?? "")
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

  db.users[index] = {
    ...db.users[index],
    name,
    bio: String(body.bio ?? ""),
    skills,
  };
  await saveDb(db);

  return ok(
    {
      user: publicUser(db.users[index]),
      session: sessionFromUser(db.users[index]),
    },
    "Profile updated.",
  );
}

