import { ok, requireAuth } from "@/lib/server/api";
import { saveDb } from "@/lib/server/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const notifications = result.auth.db.notifications
    .filter((notification) => notification.userId === result.auth.user.id)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

  return ok({ notifications, total: notifications.length }, "Notifications loaded.");
}

export async function PUT(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  result.auth.db.notifications = result.auth.db.notifications.map((notification) =>
    notification.userId === result.auth.user.id
      ? { ...notification, read: true }
      : notification,
  );
  await saveDb(result.auth.db);

  return ok({ updated: true }, "Notifications marked read.");
}

