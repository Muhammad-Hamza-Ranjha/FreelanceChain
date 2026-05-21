import { ok, requireAuth, sessionFromUser } from "@/lib/server/api";
import { saveDb } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function createWalletAddress() {
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  return `0x${Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")}`;
}

export async function PUT(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const body = (await request.json().catch(() => ({}))) as { walletAddress?: string };
  const walletAddress = String(body.walletAddress ?? "").trim() || createWalletAddress();
  const { db, user } = result.auth;
  const index = db.users.findIndex((item) => item.id === user.id);

  db.users[index] = {
    ...db.users[index],
    walletAddress,
  };
  await saveDb(db);

  return ok(sessionFromUser(db.users[index]), "Wallet connected.");
}

