import { ok, requireAuth } from "@/lib/server/api";
import { createTxHash } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  return ok(
    {
      escrowAddress: `0xE5C${crypto.randomUUID().replace(/-/g, "").slice(0, 37)}`,
      txHash: createTxHash(),
    },
    "Escrow contract deployed.",
  );
}

