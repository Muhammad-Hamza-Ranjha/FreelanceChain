import {
  fail,
  normalizeRole,
  ok,
  sessionFromUser,
  TOKEN_COOKIE,
  TOKEN_MAX_AGE,
} from "@/lib/server/api";
import { createId, getDb, saveDb } from "@/lib/server/database";
import { hashPassword } from "@/lib/server/password";
import { signJwt } from "@/lib/server/tokens";
import type { AuthRole, StoredUser } from "@/lib/server/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      fullName?: string;
      name?: string;
      email?: string;
      password?: string;
      role?: string;
      inviteCode?: string;
    };
    const name = String(body.fullName ?? body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const role = normalizeRole(String(body.role ?? "freelancer")) as AuthRole;

    if (!name) {
      return fail("Full name is required.", 400);
    }

    if (!email || !email.includes("@")) {
      return fail("Enter a valid email address.", 400);
    }

    if (password.length < 8) {
      return fail("Password must be at least 8 characters.", 400);
    }

    if (role === "admin") {
      const inviteCode = process.env.FREELANCECHAIN_ADMIN_INVITE;

      if (!inviteCode || body.inviteCode !== inviteCode) {
        return fail("Admin registration requires a valid invite code.", 403);
      }
    }

    const db = await getDb();

    if (db.users.some((user) => user.email?.toLowerCase() === email)) {
      return fail("An account with this email already exists.", 409);
    }

    const user: StoredUser = {
      id: createId("user"),
      name,
      email,
      passwordHash: await hashPassword(password),
      role,
      kycStatus: "PENDING",
      fraudScore: 0,
      bio: "",
      skills: [],
      avatar: name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join(""),
      createdAt: new Date().toISOString(),
    };

    db.users.push(user);
    await saveDb(db);

    const token = await signJwt({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    const response = ok(sessionFromUser(user), "Account created.", 201);
    response.cookies.set(TOKEN_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: TOKEN_MAX_AGE,
    });

    return response;
  } catch (error) {
    console.error("Registration failed", error);
    const message =
      process.env.NODE_ENV === "production" || !(error instanceof Error)
        ? "Registration service is unavailable. Check Firebase configuration and try again."
        : error.message;

    return fail(message, 500);
  }
}
