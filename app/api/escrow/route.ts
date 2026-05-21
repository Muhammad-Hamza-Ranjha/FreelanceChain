import { fail, ok, requireAuth } from "@/lib/server/api";
import { createId, createTxHash, saveDb } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function createEscrowAddress() {
  return `0xE5C${crypto.randomUUID().replace(/-/g, "").slice(0, 37)}`;
}

export async function POST(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const body = (await request.json().catch(() => ({}))) as {
    action?: "deploy" | "fund" | "release" | "refund";
    contractId?: string;
    amount?: number;
  };
  const action = body.action ?? "deploy";
  const contractIndex = result.auth.db.contracts.findIndex(
    (contract) => contract.id === body.contractId,
  );

  if (body.contractId && contractIndex < 0) {
    return fail("Contract not found.", 404);
  }

  const txHash = createTxHash();
  const escrowAddress = createEscrowAddress();

  if (contractIndex >= 0) {
    result.auth.db.contracts[contractIndex] = {
      ...result.auth.db.contracts[contractIndex],
      escrowAddress:
        result.auth.db.contracts[contractIndex].escrowAddress ?? escrowAddress,
      blockchainTxHash: txHash,
      status: action === "fund" || action === "deploy" ? "ACTIVE" : result.auth.db.contracts[contractIndex].status,
    };
    result.auth.db.transactions.push({
      id: createId("tx"),
      contractId: result.auth.db.contracts[contractIndex].id,
      amount: Number(body.amount ?? result.auth.db.contracts[contractIndex].totalAmount),
      type:
        action === "fund"
          ? "FUND"
          : action === "release"
            ? "RELEASE"
            : action === "refund"
              ? "REFUND"
              : "DEPLOY",
      blockchainHash: txHash,
      createdAt: new Date().toISOString(),
    });
    await saveDb(result.auth.db);
  }

  return ok(
    {
      action,
      contractId: body.contractId,
      escrowAddress:
        contractIndex >= 0
          ? result.auth.db.contracts[contractIndex].escrowAddress
          : escrowAddress,
      txHash,
      amount: Number(body.amount ?? 0),
    },
    "Escrow transaction simulated.",
  );
}

