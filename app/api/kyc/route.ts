import { fail, ok, requireAuth } from "@/lib/server/api";
import { getDb, saveDb } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const { user } = result.auth;

  if (user.role === "admin") {
    return fail("Admin accounts do not require KYC verification.", 403);
  }

  if (user.kycStatus === "VERIFIED") {
    return fail("Your identity is already verified.", 400);
  }

  const body = (await request.json().catch(() => ({}))) as {
    documentType?: string;
    documentNumber?: string;
  };

  const documentType = String(body.documentType ?? "").trim();
  const documentNumber = String(body.documentNumber ?? "").trim();

  if (!documentType || !documentNumber) {
    return fail("Document type and document number are required.", 400);
  }

  const db = await getDb();
  const index = db.users.findIndex((u) => u.id === user.id);

  if (index === -1) {
    return fail("User not found.", 404);
  }

  db.users[index] = {
    ...db.users[index],
    kycSubmittedAt: new Date().toISOString(),
    kycDocumentType: documentType,
    kycStatus: "PENDING",
  };

  await saveDb(db);

  return ok({ submitted: true }, "KYC application submitted. An admin will review it shortly.");
}
