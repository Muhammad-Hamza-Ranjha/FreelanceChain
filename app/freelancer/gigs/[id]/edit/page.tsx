"use client";

import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PricingTierCard } from "@/components/PricingTierCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";
import { formatEth, type ApiGig } from "@/lib/client-records";

export default function EditGigPage({ params }: { params: { id: string } }) {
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

  return (
    <AppShell
      role="freelancer"
      title="Edit Gig"
      description="Update real gig details, pricing tiers, and publishing status."
    >
      {!loaded ? null : gig ? (
        <form className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic info</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" defaultValue={gig.title} />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select id="category" defaultValue={gig.category}>
                      <option>Blockchain</option>
                      <option>Frontend</option>
                      <option>Design</option>
                      <option>Security</option>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select id="status" defaultValue={gig.status}>
                      <option value="ACTIVE">Active</option>
                      <option value="DRAFT">Draft</option>
                      <option value="PAUSED">Paused</option>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" defaultValue={gig.description ?? ""} />
                </div>
              </CardContent>
            </Card>
            <div className="grid gap-4 lg:grid-cols-3">
              {["Basic", "Standard", "Premium"].map((tier) => (
                <PricingTierCard key={tier} name={tier} editable highlighted={tier === "Standard"} />
              ))}
            </div>
          </div>
          <Card className="h-fit p-5">
            <h2 className="text-lg font-bold text-white">Preview</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">{gig.title}</p>
            <p className="mt-6 text-3xl font-bold text-white">
              {formatEth(Math.min(...gig.pricingTiers.map((tier) => Number(tier.price))))}
            </p>
            <Button className="mt-6 w-full">
              <Save className="h-4 w-4" />
              Save Changes
            </Button>
          </Card>
        </form>
      ) : (
        <EmptyState
          title="Gig not found"
          description="This gig does not exist in Firebase or you do not have access to it."
        />
      )}
    </AppShell>
  );
}
