import { fail, ok, publicUser, requireAuth } from "@/lib/server/api";
import { createId, saveDb } from "@/lib/server/database";
import type { Review } from "@/lib/server/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const url = new URL(request.url);
  const gigId = url.searchParams.get("gigId");
  const revieweeId = url.searchParams.get("revieweeId");
  const reviews = result.auth.db.reviews
    .filter((review) => (!gigId || review.gigId === gigId) && (!revieweeId || review.revieweeId === revieweeId))
    .map((review) => {
      const reviewer = result.auth.db.users.find((user) => user.id === review.reviewerId);
      return { ...review, reviewer: reviewer ? publicUser(reviewer) : null };
    });

  return ok({ reviews, total: reviews.length }, "Reviews loaded.");
}

export async function POST(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const body = (await request.json().catch(() => ({}))) as {
    revieweeId?: string;
    gigId?: string;
    rating?: number;
    comment?: string;
  };

  if (!body.revieweeId || !body.gigId || !body.comment) {
    return fail("Reviewee, gig, and comment are required.", 400);
  }

  const review: Review = {
    id: createId("review"),
    reviewerId: result.auth.user.id,
    revieweeId: body.revieweeId,
    gigId: body.gigId,
    rating: Math.max(1, Math.min(5, Number(body.rating ?? 5))),
    comment: body.comment,
    createdAt: new Date().toISOString(),
  };

  result.auth.db.reviews.push(review);
  await saveDb(result.auth.db);

  return ok(review, "Review posted.", 201);
}

