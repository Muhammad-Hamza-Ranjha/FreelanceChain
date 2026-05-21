"use client";

import { useRouter } from "next/navigation";
import { ImagePlus, Plus, Tags } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PricingTierCard } from "@/components/PricingTierCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";

const tierNames = ["Basic", "Standard", "Premium"] as const;

export default function CreateGigPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") ?? "").trim();
    const category = String(formData.get("category") ?? "Development");
    const description = String(formData.get("description") ?? "").trim();
    const skills = String(formData.get("skills") ?? "")
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
    const pricingTiers = tierNames.map((name) => {
      const price = Number(formData.get(`${name}-price`) ?? 0);
      const deliveryDays = Number(formData.get(`${name}-days`) ?? 0);

      return {
        name,
        price: Number.isFinite(price) ? price : 0,
        deliveryDays: Number.isFinite(deliveryDays) ? deliveryDays : 0,
        description: `${name} package`,
        features: [],
      };
    });

    if (!title || !description) {
      setMessage("Title and description are required.");
      setLoading(false);
      return;
    }

    if (pricingTiers.some((tier) => tier.price <= 0 || tier.deliveryDays <= 0)) {
      setMessage("Add a valid price and delivery days for every pricing tier.");
      setLoading(false);
      return;
    }

    const result = await apiRequest("/api/gigs", {
      method: "POST",
      body: JSON.stringify({
        title,
        category,
        description,
        skills,
        pricingTiers,
        deliveryDays: Math.min(...pricingTiers.map((tier) => tier.deliveryDays)),
        status: "ACTIVE",
      }),
    });

    if (!result.success) {
      setMessage(result.error);
      setLoading(false);
      return;
    }

    router.push("/freelancer/gigs");
    router.refresh();
  }

  return (
    <AppShell
      role="freelancer"
      title="Create Gig"
      description="Publish a service with clear scope, delivery tiers, and portfolio proof."
      requireKyc
    >
      <form className="grid gap-6" onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Gig details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  name="title"
                  placeholder="I will build a secure Web3 dashboard"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select id="category" name="category" defaultValue="Development">
                  <option>Development</option>
                  <option>Blockchain</option>
                  <option>Design</option>
                  <option>Marketing</option>
                  <option>Security</option>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe your deliverables, milestones, and what the client receives."
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-3">
          {tierNames.map((tier) => (
            <PricingTierCard key={tier} name={tier} editable highlighted={tier === "Standard"} />
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Portfolio and skills</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="space-y-2">
              <Label htmlFor="portfolio">Upload portfolio images</Label>
              <div className="flex flex-col gap-3 rounded-lg border border-dashed border-white/15 bg-white/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <ImagePlus className="h-8 w-8 text-[#3B82F6]" />
                  <div>
                    <p className="font-semibold text-white">Portfolio images</p>
                    <p className="text-sm text-slate-500">PNG, JPG, or WebP</p>
                  </div>
                </div>
                <Input id="portfolio" type="file" multiple className="max-w-sm" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="skills">Skills tags</Label>
              <div className="flex items-center gap-3">
                <Tags className="h-5 w-5 text-[#3B82F6]" />
                <Input
                  id="skills"
                  name="skills"
                  placeholder="Solidity, Next.js, WalletConnect, UI audit"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {message ? (
          <div className="rounded-md border border-red-400/25 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-200">
            {message}
          </div>
        ) : null}

        <Button type="submit" size="lg" className="w-full md:w-fit" disabled={loading}>
          <Plus className="h-5 w-5" />
          {loading ? "Publishing..." : "Publish Gig"}
        </Button>
      </form>
    </AppShell>
  );
}
