import { ok, publicUser, requireAuth } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.toLowerCase() ?? "";
  const ranked = result.auth.db.gigs
    .filter((gig) => gig.status === "ACTIVE")
    .map((gig) => {
      const freelancer = result.auth.db.users.find((user) => user.id === gig.freelancerId);
      const score =
        72 +
        (gig.skills.some((skill) => query && skill.toLowerCase().includes(query)) ? 18 : 0) +
        (gig.category.toLowerCase().includes(query) ? 10 : 0);

      return {
        ...gig,
        aiScore: Math.min(score, 99),
        freelancer: freelancer ? publicUser(freelancer) : null,
      };
    })
    .sort((left, right) => right.aiScore - left.aiScore);

  return ok({ recommendations: ranked }, "AI recommendations simulated.");
}

