import { fail, normalizeRole, ok, sessionFromUser, TOKEN_COOKIE, TOKEN_MAX_AGE } from "@/lib/server/api";
import { getDb } from "@/lib/server/database";
import { verifyPassword } from "@/lib/server/password";
import { signJwt } from "@/lib/server/tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const attempts = new Map<string, { count: number; lockedUntil?: number }>();

function getAttemptKey(email: string) {
  return email.trim().toLowerCase();
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      password?: string;
    };
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const attemptKey = getAttemptKey(email);
    const attempt = attempts.get(attemptKey);

    if (attempt?.lockedUntil && attempt.lockedUntil > Date.now()) {
      return fail("Too many failed attempts. Try again in one minute.", 429);
    }

    if (!email || !password) {
      return fail("Enter your email and password.", 400);
    }

    const db = await getDb();
    const matchingUsers = db.users.filter((item) => item.email?.toLowerCase() === email);
    let user = matchingUsers[0];
    let passwordOk = false;

    for (const candidate of matchingUsers) {
      const passwordHash =
        typeof candidate.passwordHash === "string" ? candidate.passwordHash : "";

      if (passwordHash && await verifyPassword(password, passwordHash)) {
        user = candidate;
        passwordOk = true;
        break;
      }
    }

    if (!user || !passwordOk) {
      const nextCount = (attempt?.count ?? 0) + 1;
      attempts.set(attemptKey, {
        count: nextCount,
        lockedUntil: nextCount >= 5 ? Date.now() + 60_000 : undefined,
      });
      return fail(
        nextCount >= 5
          ? "Too many failed attempts. This account is locked for one minute."
          : "Email or password is incorrect.",
        nextCount >= 5 ? 429 : 401,
      );
    }

    attempts.delete(attemptKey);
    const token = await signJwt({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: normalizeRole(user.role),
    });
    const response = ok(sessionFromUser(user), "Logged in.");
    response.cookies.set(TOKEN_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: TOKEN_MAX_AGE,
    });

    return response;
  } catch (error) {
    console.error("Login failed", error);
    const message =
      process.env.NODE_ENV === "production" || !(error instanceof Error)
        ? "Login service is unavailable. Check Firebase configuration and try again."
        : error.message;

    return fail(message, 500);
  }
}

