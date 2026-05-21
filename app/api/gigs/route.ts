import { fail, ok, publicUser, requireAuth, requireRole } from "@/lib/server/api";
import { createId, getDb, saveDb } from "@/lib/server/database";
import type { Gig, PricingTier } from "@/lib/server/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function withFreelancer(gig: Gig, db: Awaited<ReturnType<typeof getDb>>) {
  const freelancer = db.users.find((user) => user.id === gig.freelancerId);
  const prices = gig.pricingTiers.map((tier) => Number(tier.price)).filter(Number.isFinite);

  return {
    ...gig,
    freelancer: freelancer ? publicUser(freelancer) : null,
    startingPrice: prices.length ? Math.min(...prices) : 0,
  };
}

export async function GET(request: Request) {
  const result = await requireAuth(request);

  if ("response" in result) {
    return result.response;
  }

  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.toLowerCase() ?? "";
  const category = url.searchParams.get("category")?.toLowerCase() ?? "";
  const status = url.searchParams.get("status")?.toUpperCase() ?? "";
  const db = result.auth.db;
  const gigs = db.gigs
    .filter((gig) => {
      if (result.auth.user.role === "freelancer" && gig.freelancerId !== result.auth.user.id) {
        return false;
      }

      const matchesSearch =
        !search ||
        gig.title.toLowerCase().includes(search) ||
        gig.description.toLowerCase().includes(search) ||
        (gig.skills ?? []).some((skill) => skill.toLowerCase().includes(search));
      const matchesCategory = !category || gig.category.toLowerCase() === category;
      const matchesStatus = !status || gig.status === status;
      return matchesSearch && matchesCategory && matchesStatus;
    })
    .map((gig) => withFreelancer(gig, db));

  return ok({ gigs, total: gigs.length }, "Gigs loaded.");
}

export async function POST(request: Request) {
  const result = await requireRole(request, ["freelancer"]);

  if ("response" in result) {
    return result.response;
  }

  const body = (await request.json().catch(() => ({}))) as {
    title?: string;
    category?: string;
    description?: string;
    skills?: string[];
    pricingTiers?: PricingTier[];
    deliveryDays?: number;
    status?: Gig["status"];
  };
  const title = String(body.title ?? "").trim();
  const description = String(body.description ?? "").trim();

  if (!title || !description) {
    return fail("Title and description are required.", 400);
  }

  const tiers = body.pricingTiers?.length
    ? body.pricingTiers
    : [
        {
          name: "Basic" as const,
          price: 0.25,
          deliveryDays: 3,
          description: "Starter delivery",
          features: ["One milestone"],
        },
      ];
  const gig: Gig = {
    id: createId("gig"),
    freelancerId: result.auth.user.id,
    title,
    category: String(body.category ?? "Blockchain"),
    description,
    skills: body.skills ?? [],
    pricingTiers: tiers,
    deliveryDays: Number(body.deliveryDays ?? tiers[0].deliveryDays),
    status: body.status ?? "DRAFT",
    createdAt: new Date().toISOString(),
  };

  result.auth.db.gigs.push(gig);
  await saveDb(result.auth.db);

  return ok(withFreelancer(gig, result.auth.db), "Gig created.", 201);
}

