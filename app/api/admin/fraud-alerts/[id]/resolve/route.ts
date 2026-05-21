import { fail, ok, requireRole } from "@/lib/server/api";
import { saveDb } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const result = await requireRole(request, ["admin"]);

  if ("response" in result) {
    return result.response;
  }

  const index = result.auth.db.fraudAlerts.findIndex((alert) => alert.id === params.id);

  if (index < 0) {
    return fail("Fraud alert not found.", 404);
  }

  result.auth.db.fraudAlerts[index] = {
    ...result.auth.db.fraudAlerts[index],
    status: "RESOLVED",
  };
  await saveDb(result.auth.db);

  return ok(result.auth.db.fraudAlerts[index], "Fraud alert resolved.");
}

