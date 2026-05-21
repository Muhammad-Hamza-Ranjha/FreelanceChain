import { NextRequest, NextResponse } from "next/server";
import { verifyJwt } from "@/lib/server/tokens";
import type { AuthRole } from "@/types";

const TOKEN_COOKIE = "token";

const roleRoutes: Array<[string, AuthRole]> = [
  ["/freelancer", "freelancer"],
  ["/client", "client"],
  ["/admin", "admin"],
];

const authenticatedRoutes = ["/messages", "/profile", "/notifications", "/kyc"];

function isPublicPath(pathname: string) {
  return (
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/api/auth/") ||
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico"
  );
}

function loginRedirect(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname) || pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  const protectedRole = roleRoutes.find(([prefix]) => pathname.startsWith(prefix));
  const needsAnyAuth = authenticatedRoutes.some((prefix) => pathname.startsWith(prefix));

  if (!protectedRole && !needsAnyAuth) {
    return NextResponse.next();
  }

  const token = request.cookies.get(TOKEN_COOKIE)?.value;

  if (!token) {
    return loginRedirect(request);
  }

  const payload = await verifyJwt(token);

  if (!payload) {
    return loginRedirect(request);
  }

  if (protectedRole && payload.role !== protectedRole[1]) {
    const url = request.nextUrl.clone();
    url.pathname =
      payload.role === "admin"
        ? "/admin/dashboard"
        : payload.role === "freelancer"
          ? "/freelancer/dashboard"
          : "/client/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!.*\\..*).*)"],
};
