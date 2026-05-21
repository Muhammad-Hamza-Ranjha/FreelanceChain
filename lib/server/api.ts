import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/database";
import { verifyJwt } from "@/lib/server/tokens";
import type { AuthRole, StoredUser } from "@/lib/server/types";
import type { PublicUser } from "@/types";

export const TOKEN_COOKIE = "token";
export const TOKEN_MAX_AGE = 60 * 60 * 24 * 7;

export function ok<T>(data: T, message = "OK", status = 200) {
  return NextResponse.json({ success: true, data, message }, { status });
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ success: false, error }, { status });
}

function getCookie(request: Request, name: string) {
  const cookie = request.headers.get("cookie");

  if (!cookie) {
    return null;
  }

  const parts = cookie.split(";").map((part) => part.trim());
  const match = parts.find((part) => part.startsWith(`${name}=`));

  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

export function publicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    walletAddress: user.walletAddress,
    kycStatus: user.kycStatus,
    kycSubmittedAt: user.kycSubmittedAt,
    kycDocumentType: user.kycDocumentType,
    fraudScore: user.fraudScore,
    bio: user.bio,
    skills: user.skills,
    avatar: user.avatar,
  };
}

export function sessionFromUser(user: StoredUser) {
  return {
    userId: user.id,
    fullName: user.name,
    email: user.email,
    role: user.role,
    walletAddress: user.walletAddress,
    kycStatus: user.kycStatus ?? "PENDING",
    kycSubmittedAt: user.kycSubmittedAt,
  };
}

export async function getAuth(request: Request) {
  const token = getCookie(request, TOKEN_COOKIE);

  if (!token) {
    return null;
  }

  const payload = await verifyJwt(token);

  if (!payload) {
    return null;
  }

  const db = await getDb();
  const user = db.users.find((item) => item.id === payload.sub);

  if (!user) {
    return null;
  }

  return { user, db, payload };
}

export async function requireAuth(request: Request) {
  const auth = await getAuth(request);

  if (!auth) {
    return { response: fail("Authentication required.", 401) };
  }

  return { auth };
}

export async function requireRole(request: Request, roles: AuthRole[]) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result;
  }

  if (!roles.includes(result.auth.user.role)) {
    return { response: fail("You do not have permission to access this resource.", 403) };
  }

  return result;
}

export function normalizeRole(role: string): AuthRole {
  if (role === "freelancer" || role === "seller") {
    return "freelancer";
  }

  if (role === "client" || role === "buyer") {
    return "client";
  }

  return "admin";
}

