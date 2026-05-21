"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { GigCard } from "@/components/GigCard";
import { buttonClassName } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";
import { gigToCard, type ApiGig } from "@/lib/client-records";

export default function FreelancerGigsPage() {
  const [gigs, setGigs] = useState<ApiGig[]>([]);

  useEffect(() => {
    apiRequest<{ gigs: ApiGig[] }>("/api/gigs").then((result) => {
      if (result.success) {
        setGigs(result.data.gigs);
      }
    });
  }, []);

  return (
    <AppShell
      role="freelancer"
      title="My Gigs"
      description="Manage real public services, drafts, and paused listings."
    >
      <div className="mb-6 flex justify-end">
        <Link
          href="/freelancer/gigs/create"
          className={buttonClassName({ size: "lg" })}
        >
          <Plus className="h-5 w-5" />
          Create Gig
        </Link>
      </div>
      {gigs.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {gigs.map((gig) => (
            <GigCard key={gig.id} gig={gigToCard(gig)} mode="manage" />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No gigs yet"
          description="Create your first gig to make it available in the marketplace."
        />
      )}
    </AppShell>
  );
}
