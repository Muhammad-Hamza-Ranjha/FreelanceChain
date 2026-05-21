import { fail, ok, requireRole } from "@/lib/server/api";
import { saveDb } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const result = await requireRole(request, ["freelancer"]);

  if ("response" in result) {
    return result.response;
  }

  const body = (await request.json().catch(() => ({}))) as { deliveryNote?: string };
  const index = result.auth.db.milestones.findIndex((item) => item.id === params.id);

  if (index < 0) {
    return fail("Milestone not found.", 404);
  }

  result.auth.db.milestones[index] = {
    ...result.auth.db.milestones[index],
    status: "DELIVERED",
    deliveryNote: String(body.deliveryNote ?? "Delivery submitted."),
  };
  await saveDb(result.auth.db);

  return ok(result.auth.db.milestones[index], "Milestone delivered.");
}

