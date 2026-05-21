import { fail, ok, publicUser, requireAuth } from "@/lib/server/api";
import { saveDb } from "@/lib/server/database";
import type { Gig } from "@/lib/server/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function canEdit(userId: string, role: string, gig: Gig) {
  return role === "admin" || gig.freelancerId === userId;
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const { db } = result.auth;
  const gig = db.gigs.find((item) => item.id === params.id);

  if (!gig) {
    return fail("Gig not found.", 404);
  }

  const freelancer = db.users.find((user) => user.id === gig.freelancerId);
  const reviews = db.reviews.filter((review) => review.gigId === gig.id);

  return ok(
    {
      ...gig,
      freelancer: freelancer ? publicUser(freelancer) : null,
      reviews,
    },
    "Gig loaded.",
  );
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const { db, user } = result.auth;
  const index = db.gigs.findIndex((gig) => gig.id === params.id);

  if (index < 0) {
    return fail("Gig not found.", 404);
  }

  if (!canEdit(user.id, user.role, db.gigs[index])) {
    return fail("Only the owner or an admin can update this gig.", 403);
  }

  const body = (await request.json().catch(() => ({}))) as Partial<Gig>;
  db.gigs[index] = {
    ...db.gigs[index],
    ...body,
    id: db.gigs[index].id,
    freelancerId: db.gigs[index].freelancerId,
  };
  await saveDb(db);

  return ok(db.gigs[index], "Gig updated.");
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const { db, user } = result.auth;
  const gig = db.gigs.find((item) => item.id === params.id);

  if (!gig) {
    return fail("Gig not found.", 404);
  }

  if (!canEdit(user.id, user.role, gig)) {
    return fail("Only the owner or an admin can delete this gig.", 403);
  }

  db.gigs = db.gigs.filter((item) => item.id !== params.id);
  await saveDb(db);

  return ok({ deleted: true }, "Gig deleted.");
}

