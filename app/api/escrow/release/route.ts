import { fail, ok, requireAuth } from "@/lib/server/api";
import { createId, createTxHash, saveDb } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const body = (await request.json().catch(() => ({}))) as {
    contractId?: string;
    amount?: number;
  };
  const contract = result.auth.db.contracts.find((item) => item.id === body.contractId);

  if (!contract) {
    return fail("Contract not found.", 404);
  }

  const txHash = createTxHash();
  result.auth.db.transactions.push({
    id: createId("tx"),
    contractId: contract.id,
    amount: Number(body.amount ?? contract.totalAmount),
    type: "RELEASE",
    blockchainHash: txHash,
    createdAt: new Date().toISOString(),
  });
  await saveDb(result.auth.db);

  return ok({ txHash }, "Escrow payment released.");
}

