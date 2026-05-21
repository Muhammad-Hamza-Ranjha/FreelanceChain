"use client";

import { BadgeCheck, ShieldCheck, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PricingTierCard } from "@/components/PricingTierCard";
import { StatusBadge } from "@/components/StatusBadge";
import { UserAvatar } from "@/components/UserAvatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { formatEth, statusLabel, type ApiGig, type ApiReview } from "@/lib/client-records";

type PageProps = {
  params: {
    id: string;
  };
};

export default function GigDetailPage({ params }: PageProps) {
  const router = useRouter();
  const [gig, setGig] = useState<ApiGig | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    apiRequest<ApiGig>(`/api/gigs/${params.id}`).then((result) => {
      if (result.success) {
        setGig(result.data);
      }
      setLoaded(true);
    });
  }, [params.id]);

  if (!loaded) {
    return (
      <AppShell role="client" title="Gig Detail">
        <EmptyState title="Loading gig" description="Fetching this gig from Firebase." />
      </AppShell>
    );
  }

  if (!gig) {
    return (
      <AppShell role="client" title="Gig Not Found">
        <EmptyState
          title="Gig not found"
          description="This listing does not exist in Firebase anymore."
        />
      </AppShell>
    );
  }

  const reviews = (gig.reviews ?? []) as ApiReview[];

  return (
    <AppShell
      role="client"
      title={gig.title}
      description="Review real portfolio proof, freelancer trust signals, pricing tiers, and client feedback."
    >
      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-6">
          <div className="grid gap-3 md:grid-cols-[1fr_0.45fr]">
            <div className="min-h-80 rounded-lg border border-white/10 bg-[#111C31] p-5">
              <div className="flex h-full items-center justify-center rounded-md border border-dashed border-white/10 text-sm text-slate-500">
                Portfolio images will appear after the freelancer uploads them.
              </div>
            </div>
            <div className="grid gap-3">
              {[1, 2, 3].map((image) => (
                <div
                  key={image}
                  className="min-h-24 rounded-lg border border-dashed border-white/10 bg-white/[0.03] p-3"
                />
              ))}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {gig.pricingTiers.map((tier, index) => (
              <PricingTierCard
                key={tier.name}
                name={tier.name}
                price={formatEth(tier.price)}
                delivery={`${tier.deliveryDays} days`}
                description={tier.description}
                features={tier.features}
                highlighted={index === 1}
                onHire={() => {
                  const qs = new URLSearchParams({
                    freelancerId: gig.freelancer?.id ?? "",
                    freelancerName: gig.freelancer?.name ?? "",
                    gigTitle: gig.title,
                    gigDescription: gig.description ?? "",
                    tierName: tier.name,
                    tierDescription: tier.description ?? "",
                    tierPrice: String(tier.price),
                    tierDays: String(tier.deliveryDays),
                  });
                  router.push(`/client/contracts/create?${qs.toString()}`);
                }}
              />
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Reviews</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              {reviews.length ? (
                reviews.map((review) => (
                  <div key={review.id} className="border-b border-white/10 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-white">
                        {review.reviewer?.name ?? "Client"}
                      </p>
                      <div className="flex items-center gap-1 text-amber-200">
                        <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                        {review.rating}
                      </div>
                    </div>
                    <p className="mt-2 leading-7 text-slate-400">{review.comment}</p>
                  </div>
                ))
              ) : (
                <EmptyState title="No reviews yet" description="Real client reviews will appear here." />
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Freelancer profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-4">
              <UserAvatar
                name={gig.freelancer?.name ?? "Freelancer"}
                initials={gig.freelancer?.avatar}
                className="h-14 w-14 text-lg"
              />
              <div>
                <p className="text-xl font-bold text-white">
                  {gig.freelancer?.name ?? "Freelancer"}
                </p>
                <div className="flex items-center gap-1 text-amber-200">
                  <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                  0.0 <span className="text-slate-500">({reviews.length})</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                <p className="text-sm text-slate-500">Completed</p>
                <p className="mt-1 text-2xl font-bold text-white">0</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                <p className="text-sm text-slate-500">On time</p>
                <p className="mt-1 text-2xl font-bold text-white">0%</p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-[#22C55E]" />
                {gig.freelancer?.kycStatus === "VERIFIED" ? "KYC verified" : "KYC pending"}
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#3B82F6]" />
                Escrow-safe contract flow
              </div>
              <StatusBadge status={statusLabel(gig.status)} />
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
