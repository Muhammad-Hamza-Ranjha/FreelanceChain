import { fail, ok, requireAuth } from "@/lib/server/api";
import { saveDb } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const result = await requireAuth(request);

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
    status: "DISPUTED",
  };
  const contractIndex = result.auth.db.contracts.findIndex(
    (contract) => contract.id === milestone.contractId,
  );

  if (contractIndex >= 0) {
    result.auth.db.contracts[contractIndex] = {
      ...result.auth.db.contracts[contractIndex],
      status: "DISPUTED",
    };
  }

  await saveDb(result.auth.db);

  return ok(result.auth.db.milestones[index], "Milestone disputed and funds locked.");
}

