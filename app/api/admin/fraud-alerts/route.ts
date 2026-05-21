import { ok, publicUser, requireRole } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await requireRole(request, ["admin"]);

  if ("response" in result) {
    return result.response;
  }

  const alerts = result.auth.db.fraudAlerts.map((alert) => {
    const user = result.auth.db.users.find((item) => item.id === alert.userId);
    return {
      ...alert,
      user: user ? publicUser(user) : null,
    };
  });

  return ok({ alerts, total: alerts.length }, "Fraud alerts loaded.");
}

