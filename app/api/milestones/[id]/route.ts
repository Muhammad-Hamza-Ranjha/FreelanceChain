import { fail, ok, requireAuth } from "@/lib/server/api";
import { saveDb } from "@/lib/server/database";
import type { MilestoneStatus } from "@/lib/server/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const index = result.auth.db.milestones.findIndex((item) => item.id === params.id);

  if (index < 0) {
    return fail("Milestone not found.", 404);
  }

  const body = (await request.json().catch(() => ({}))) as {
    status?: MilestoneStatus;
    deliveryNote?: string;
  };
  result.auth.db.milestones[index] = {
    ...result.auth.db.milestones[index],
    status: body.status ?? result.auth.db.milestones[index].status,
    deliveryNote: body.deliveryNote ?? result.auth.db.milestones[index].deliveryNote,
  };
  await saveDb(result.auth.db);

  return ok(result.auth.db.milestones[index], "Milestone updated.");
}

