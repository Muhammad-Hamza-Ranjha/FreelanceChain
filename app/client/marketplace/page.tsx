"use client";

import { Clock3, Filter, Search, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { GigCard } from "@/components/GigCard";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { apiRequest } from "@/lib/api";
import { gigToCard, type ApiGig } from "@/lib/client-records";

export default function MarketplacePage() {
  const [query, setQuery] = useState("");
  const [gigs, setGigs] = useState<ApiGig[]>([]);

  useEffect(() => {
    apiRequest<{ gigs: ApiGig[] }>("/api/gigs?status=ACTIVE").then((result) => {
      if (result.success) {
        setGigs(result.data.gigs);
      }
    });
  }, []);

  const visibleGigs = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return gigs;
    }

    return gigs.filter(
      (gig) =>
        gig.title.toLowerCase().includes(normalized) ||
        gig.category.toLowerCase().includes(normalized) ||
        (gig.skills ?? []).some((skill) => skill.toLowerCase().includes(normalized)),
    );
  }, [gigs, query]);
  const averageRating = 0;
  const medianDelivery = visibleGigs[0]?.deliveryDays ?? 0;

  return (
    <AppShell
      role="client"
      title="Marketplace"
      description="Search verified gigs, compare ratings, and open escrow-ready offers."
    >
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
          <Input
            className="pl-10"
            placeholder="Search real gigs..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <Select className="md:w-52" defaultValue="recommended">
          <option value="recommended">Recommended</option>
          <option value="price">Lowest price</option>
          <option value="rating">Highest rating</option>
        </Select>
      </div>

      <div className="grid gap-6 xl:grid-cols-[280px_1fr]">
        <Card className="h-fit p-5">
          <div className="mb-5 flex items-center gap-2">
            <Filter className="h-5 w-5 text-[#3B82F6]" />
            <h2 className="font-bold text-white">Filters</h2>
          </div>
          <div className="grid gap-5">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select id="category" defaultValue="all">
                <option value="all">All categories</option>
                <option>Development</option>
                <option>Blockchain</option>
                <option>Design</option>
                <option>Marketing</option>
              </Select>
            </div>
            <div className="space-y-3">
              <Label htmlFor="budget">Budget range</Label>
              <input id="budget" type="range" min="1" max="10" defaultValue="6" className="w-full" />
              <div className="flex justify-between text-sm text-slate-500">
                <span>0 ETH</span>
                <span>Live data</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rating">Rating filter</Label>
              <Select id="rating" defaultValue="all">
                <option value="all">All ratings</option>
                <option value="4">4 stars and up</option>
                <option value="45">4.5 stars and up</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="delivery">Delivery time</Label>
              <Select id="delivery" defaultValue="all">
                <option value="all">Any delivery time</option>
                <option value="day">24 hours</option>
                <option value="week">Up to 7 days</option>
                <option value="month">Up to 30 days</option>
              </Select>
            </div>
            <div className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-amber-300" />
                {averageRating.toFixed(1)} average rating
              </div>
              <div className="flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-[#22C55E]" />
                {medianDelivery} day delivery signal
              </div>
            </div>
          </div>
        </Card>

        {visibleGigs.length ? (
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {visibleGigs.map((gig, index) => (
              <GigCard key={gig.id} gig={gigToCard(gig)} recommended={index < 3} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No gigs available"
            description="Active gigs from real freelancers will appear here after they are published."
          />
        )}
      </div>
    </AppShell>
  );
}
