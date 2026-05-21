import type { AuthRole } from "@/types";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export type JwtSession = {
  sub: string;
  email: string;
  name: string;
  role: AuthRole;
};

export type JwtPayload = JwtSession & {
  iat: number;
  exp: number;
};

function getSecret() {
  return process.env.JWT_SECRET ?? "freelancechain-dev-secret";
}

function base64UrlEncode(bytes: Uint8Array) {
  let binary = "";
  const chunkSize = 0x8000;

  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...Array.from(bytes.slice(index, index + chunkSize)));
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function encodeJson(value: unknown) {
  return base64UrlEncode(encoder.encode(JSON.stringify(value)));
}

function decodeJson<T>(value: string) {
  return JSON.parse(decoder.decode(base64UrlDecode(value))) as T;
}

async function hmacSha256(value: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  return new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
}

function constantTimeEqual(left: string, right: string) {
  if (left.length !== right.length) {
    return false;
  }

  let diff = 0;

  for (let index = 0; index < left.length; index += 1) {
    diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }

  return diff === 0;
}

export async function signJwt(session: JwtSession, maxAgeSeconds = 60 * 60 * 24 * 7) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const header = encodeJson({ alg: "HS256", typ: "JWT" });
  const payload = encodeJson({
    ...session,
    iat: issuedAt,
    exp: issuedAt + maxAgeSeconds,
  });
  const unsignedToken = `${header}.${payload}`;
  const signature = base64UrlEncode(await hmacSha256(unsignedToken));

  return `${unsignedToken}.${signature}`;
}

export async function verifyJwt(token: string) {
  const [header, payload, signature] = token.split(".");

  if (!header || !payload || !signature) {
    return null;
  }

  const expectedSignature = base64UrlEncode(await hmacSha256(`${header}.${payload}`));

  if (!constantTimeEqual(signature, expectedSignature)) {
    return null;
  }

  try {
    const decoded = decodeJson<JwtPayload>(payload);

    if (!decoded.sub || !decoded.role || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

