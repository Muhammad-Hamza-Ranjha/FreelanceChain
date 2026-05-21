import { fail, ok, publicUser, requireAuth } from "@/lib/server/api";
import { saveDb } from "@/lib/server/database";
import type { ContractStatus } from "@/lib/server/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function canView(contract: { clientId: string; freelancerId: string }, userId: string, role: string) {
  return role === "admin" || contract.clientId === userId || contract.freelancerId === userId;
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const { db, user } = result.auth;
  const contract = db.contracts.find((item) => item.id === params.id);

  if (!contract) {
    return fail("Contract not found.", 404);
  }

  if (!canView(contract, user.id, user.role)) {
    return fail("You do not have access to this contract.", 403);
  }

  const client = db.users.find((item) => item.id === contract.clientId);
  const freelancer = db.users.find((item) => item.id === contract.freelancerId);

  return ok(
    {
      ...contract,
      client: client ? publicUser(client) : null,
      freelancer: freelancer ? publicUser(freelancer) : null,
      milestones: db.milestones.filter((item) => item.contractId === contract.id),
      messages: db.messages.filter((item) => item.contractId === contract.id).slice(-5),
      transactions: db.transactions.filter((item) => item.contractId === contract.id),
    },
    "Contract loaded.",
  );
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const { db, user } = result.auth;
  const index = db.contracts.findIndex((item) => item.id === params.id);

  if (index < 0) {
    return fail("Contract not found.", 404);
  }

  if (!canView(db.contracts[index], user.id, user.role)) {
    return fail("You do not have access to this contract.", 403);
  }

  const body = (await request.json().catch(() => ({}))) as {
    status?: ContractStatus;
    blockchainTxHash?: string;
  };
  db.contracts[index] = {
    ...db.contracts[index],
    status: body.status ?? db.contracts[index].status,
    blockchainTxHash: body.blockchainTxHash ?? db.contracts[index].blockchainTxHash,
  };
  await saveDb(db);

  return ok(db.contracts[index], "Contract updated.");
}

