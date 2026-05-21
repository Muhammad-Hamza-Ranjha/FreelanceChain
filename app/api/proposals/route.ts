import { fail, ok, requireAuth, requireRole } from "@/lib/server/api";
import { createId, saveDb } from "@/lib/server/database";
import type { Proposal } from "@/lib/server/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const { db, user } = result.auth;
  const proposals = db.proposals.filter((proposal) => {
    if (user.role === "admin") {
      return true;
    }

    return proposal.clientId === user.id || proposal.freelancerId === user.id;
  });

  return ok({ proposals, total: proposals.length }, "Proposals loaded.");
}

export async function POST(request: Request) {
  const result = await requireRole(request, ["freelancer"]);

  if ("response" in result) {
    return result.response;
  }

  const body = (await request.json().catch(() => ({}))) as {
    clientId?: string;
    title?: string;
    amount?: number;
  };

  if (!body.clientId || !body.title) {
    return fail("Client and title are required.", 400);
  }

  const proposal: Proposal = {
    id: createId("proposal"),
    freelancerId: result.auth.user.id,
    clientId: body.clientId,
    title: body.title,
    amount: Number(body.amount ?? 0),
    status: "SENT",
    createdAt: new Date().toISOString(),
  };

  result.auth.db.proposals.push(proposal);
  await saveDb(result.auth.db);

  return ok(proposal, "Proposal sent.", 201);
}

