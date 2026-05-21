import { apiRequest } from "@/lib/api";

export type AuthRole = "freelancer" | "client" | "admin";

export type AuthSession = {
  userId: string;
  fullName: string;
  email: string;
  role: AuthRole;
  walletAddress?: string;
  kycStatus: "PENDING" | "VERIFIED" | "REJECTED";
  kycSubmittedAt?: string;
};

type ProfileUpdateResult = {
  user: unknown;
  session: AuthSession;
};

export function normalizeRole(role: string): AuthRole {
  if (role === "seller" || role === "freelancer") {
    return "freelancer";
  }

  if (role === "buyer" || role === "client") {
    return "client";
  }

  return "admin";
}

export function getDashboardPath(role: AuthRole) {
  if (role === "admin") {
    return "/admin/dashboard";
  }

  if (role === "freelancer") {
    return "/freelancer/dashboard";
  }

  return "/client/dashboard";
}

export function getProfilePath(role: AuthRole) {
  if (role === "admin") {
    return "/admin/profile";
  }

  if (role === "freelancer") {
    return "/freelancer/profile";
  }

  return "/client/profile";
}

export async function registerUser({
  fullName,
  email,
  password,
  role,
}: {
  fullName: string;
  email: string;
  password: string;
  role: AuthRole;
}) {
  const result = await apiRequest<AuthSession>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ fullName, email, password, role }),
  });

  if (!result.success) {
    return { ok: false as const, message: result.error };
  }

  return { ok: true as const, session: result.data };
}

export async function loginUser(email: string, password: string) {
  const result = await apiRequest<AuthSession>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (!result.success) {
    return { ok: false as const, message: result.error };
  }

  return { ok: true as const, session: result.data };
}

export async function getSession() {
  const result = await apiRequest<AuthSession>("/api/auth/session");

  if (!result.success) {
    return null;
  }

  return result.data;
}

export async function logoutUser() {
  await apiRequest<null>("/api/auth/logout", { method: "POST" });
}

export async function updateCurrentUserProfile({
  fullName,
  bio,
  skills,
}: {
  fullName: string;
  bio: string;
  skills: string[];
}) {
  const result = await apiRequest<ProfileUpdateResult>("/api/users/me", {
    method: "PUT",
    body: JSON.stringify({ fullName, bio, skills }),
  });

  if (!result.success) {
    return { ok: false as const, message: result.error };
  }

  return { ok: true as const, session: result.data.session };
}

export async function updateCurrentUserPassword(
  currentPassword: string,
  newPassword: string,
) {
  const result = await apiRequest<{ updated: boolean }>("/api/users/me/password", {
    method: "PUT",
    body: JSON.stringify({ currentPassword, newPassword }),
  });

  if (!result.success) {
    return { ok: false as const, message: result.error };
  }

  return { ok: true as const, message: result.message };
}

export async function connectWalletToCurrentUser(walletAddress?: string) {
  const result = await apiRequest<AuthSession>("/api/users/me/wallet", {
    method: "PUT",
    body: JSON.stringify({ walletAddress }),
  });

  if (!result.success) {
    return { ok: false as const, message: result.error };
  }

  return { ok: true as const, session: result.data };
}

