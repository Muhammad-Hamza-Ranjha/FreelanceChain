import { fail, ok, publicUser, requireAuth, requireRole } from "@/lib/server/api";
import { createId, getDb, saveDb } from "@/lib/server/database";
import type { Contract, Milestone } from "@/lib/server/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function serializeContract(contract: Contract, db: Awaited<ReturnType<typeof getDb>>) {
  const milestones = db.milestones.filter((milestone) => milestone.contractId === contract.id);
  const client = db.users.find((user) => user.id === contract.clientId);
  const freelancer = db.users.find((user) => user.id === contract.freelancerId);
  const completed = milestones.filter((milestone) => milestone.status === "APPROVED").length;

  return {
    ...contract,
    client: client ? publicUser(client) : null,
    freelancer: freelancer ? publicUser(freelancer) : null,
    milestones,
    progress: milestones.length ? Math.round((completed / milestones.length) * 100) : 0,
  };
}

export async function GET(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const { db, user } = result.auth;
  const contracts = db.contracts
    .filter((contract) => {
      if (user.role === "admin") {
        return true;
      }

      return contract.clientId === user.id || contract.freelancerId === user.id;
    })
    .map((contract) => serializeContract(contract, db));

  return ok({ contracts, total: contracts.length }, "Contracts loaded.");
}

export async function POST(request: Request) {
  const result = await requireRole(request, ["client"]);

  if ("response" in result) {
    return result.response;
  }

  const body = (await request.json().catch(() => ({}))) as {
    title?: string;
    description?: string;
    freelancerId?: string;
    freelancerName?: string;
    milestones?: Array<{ description: string; amount: number; deadline: string }>;
  };
  const title = String(body.title ?? "").trim();
  const milestones = body.milestones ?? [];

  if (!title || !milestones.length) {
    return fail("Contract title and at least one milestone are required.", 400);
  }

  const freelancer =
    result.auth.db.users.find((user) => user.id === body.freelancerId) ??
    result.auth.db.users.find(
      (user) =>
        user.role === "freelancer" &&
        user.name.toLowerCase() === String(body.freelancerName ?? "").toLowerCase(),
    ) ??
    result.auth.db.users.find((user) => user.role === "freelancer");

  if (!freelancer) {
    return fail("No freelancer account is available for this contract.", 400);
  }

  const contract: Contract = {
    id: createId("CON").toUpperCase(),
    clientId: result.auth.user.id,
    freelancerId: freelancer.id,
    title,
    description: String(body.description ?? ""),
    totalAmount: milestones.reduce((sum, milestone) => sum + Number(milestone.amount), 0),
    status: "DRAFT",
    createdAt: new Date().toISOString(),
  };
  const createdMilestones: Milestone[] = milestones.map((milestone) => ({
    id: createId("milestone"),
    contractId: contract.id,
    description: milestone.description,
    amount: Number(milestone.amount),
    deadline: milestone.deadline,
    status: "PENDING",
  }));

  result.auth.db.contracts.push(contract);
  result.auth.db.milestones.push(...createdMilestones);
  await saveDb(result.auth.db);

  return ok(serializeContract(contract, result.auth.db), "Contract created.", 201);
}

