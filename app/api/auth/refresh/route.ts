import { requireAuth, ok, TOKEN_COOKIE, TOKEN_MAX_AGE } from "@/lib/server/api";
import { signJwt } from "@/lib/server/tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const { user } = result.auth;
  const token = await signJwt({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
  const response = ok({ refreshed: true }, "Session refreshed.");
  response.cookies.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TOKEN_MAX_AGE,
  });

  return response;
}

