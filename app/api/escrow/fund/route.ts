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
  const index = result.auth.db.contracts.findIndex(
    (contract) => contract.id === body.contractId,
  );

  if (index < 0) {
    return fail("Contract not found.", 404);
  }

  const txHash = createTxHash();
  result.auth.db.contracts[index] = {
    ...result.auth.db.contracts[index],
    status: "ACTIVE",
    blockchainTxHash: txHash,
  };
  result.auth.db.transactions.push({
    id: createId("tx"),
    contractId: result.auth.db.contracts[index].id,
    amount: Number(body.amount ?? result.auth.db.contracts[index].totalAmount),
    type: "FUND",
    blockchainHash: txHash,
    createdAt: new Date().toISOString(),
  });
  await saveDb(result.auth.db);

  return ok({ txHash }, "Escrow funded.");
}

