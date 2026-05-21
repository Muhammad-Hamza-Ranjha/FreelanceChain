import { fail, ok, requireRole } from "@/lib/server/api";
import { createId, createTxHash, saveDb } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const result = await requireRole(request, ["client"]);

  if ("response" in result) {
    return result.response;
  }

  const index = result.auth.db.milestones.findIndex((item) => item.id === params.id);

  if (index < 0) {
    return fail("Milestone not found.", 404);
  }

  const milestone = result.auth.db.milestones[index];
  result.auth.db.milestones[index] = {
    ...milestone,
    status: "APPROVED",
  };
  result.auth.db.transactions.push({
    id: createId("tx"),
    contractId: milestone.contractId,
    amount: milestone.amount,
    type: "RELEASE",
    blockchainHash: createTxHash(),
    createdAt: new Date().toISOString(),
  });
  await saveDb(result.auth.db);

  return ok(result.auth.db.milestones[index], "Milestone approved and payment released.");
}

