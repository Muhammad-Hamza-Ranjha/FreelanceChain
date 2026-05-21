import { fail, ok, publicUser, requireAuth } from "@/lib/server/api";
import { createId, saveDb } from "@/lib/server/database";
import type { Message } from "@/lib/server/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function canAccess(contract: { clientId: string; freelancerId: string }, userId: string, role: string) {
  return role === "admin" || contract.clientId === userId || contract.freelancerId === userId;
}

export async function GET(
  request: Request,
  { params }: { params: { contractId: string } },
) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const contract = result.auth.db.contracts.find((item) => item.id === params.contractId);

  if (!contract) {
    return fail("Contract not found.", 404);
  }

  if (!canAccess(contract, result.auth.user.id, result.auth.user.role)) {
    return fail("You do not have access to this conversation.", 403);
  }

  const messages = result.auth.db.messages
    .filter((message) => message.contractId === params.contractId)
    .map((message) => {
      const sender = result.auth.db.users.find((user) => user.id === message.senderId);
      return {
        ...message,
        sender: sender ? publicUser(sender) : null,
      };
    });

  return ok({ contract, messages }, "Messages loaded.");
}

export async function POST(
  request: Request,
  { params }: { params: { contractId: string } },
) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const contract = result.auth.db.contracts.find((item) => item.id === params.contractId);

  if (!contract) {
    return fail("Contract not found.", 404);
  }

  if (!canAccess(contract, result.auth.user.id, result.auth.user.role)) {
    return fail("You do not have access to this conversation.", 403);
  }

  const body = (await request.json().catch(() => ({}))) as {
    content?: string;
    attachmentName?: string;
  };
  const content = String(body.content ?? "").trim();

  if (!content) {
    return fail("Message cannot be empty.", 400);
  }

  const message: Message = {
    id: createId("msg"),
    contractId: params.contractId,
    senderId: result.auth.user.id,
    content,
    attachmentName: body.attachmentName,
    read: false,
    createdAt: new Date().toISOString(),
  };

  result.auth.db.messages.push(message);
  await saveDb(result.auth.db);

  return ok(message, "Message sent.", 201);
}

