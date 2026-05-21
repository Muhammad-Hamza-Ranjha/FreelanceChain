"use client";

import { Plus, Send } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { ContractStepWizard } from "@/components/ContractStepWizard";
import { WalletConnectButton } from "@/components/WalletConnectButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";
import type { ApiContract } from "@/lib/client-records";

type Milestone = { description: string; amount: string; deadline: string };

function defaultDeadline(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export default function ContractCreatePage() {
  const router = useRouter();
  const params = useSearchParams();

  const freelancerId = params.get("freelancerId") ?? "";
  const freelancerName = params.get("freelancerName") ?? "";
  const gigTitle = params.get("gigTitle") ?? "";
  const gigDescription = params.get("gigDescription") ?? "";
  const tierName = params.get("tierName") ?? "";
  const tierDescription = params.get("tierDescription") ?? "";
  const tierPrice = params.get("tierPrice") ?? "";
  const tierDays = Number(params.get("tierDays") ?? 7);

  const [title, setTitle] = useState(
    gigTitle && tierName ? `${gigTitle} – ${tierName}` : gigTitle,
  );
  const [description, setDescription] = useState(gigDescription || tierDescription);
  const [milestones, setMilestones] = useState<Milestone[]>([
    {
      description: tierDescription || (tierName ? `${tierName} delivery` : ""),
      amount: tierPrice,
      deadline: defaultDeadline(tierDays),
    },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function updateMilestone(index: number, field: keyof Milestone, value: string) {
    setMilestones((prev) =>
      prev.map((m, i) => (i === index ? { ...m, [field]: value } : m)),
    );
  }

  function addMilestone() {
    setMilestones((prev) => [...prev, { description: "", amount: "", deadline: "" }]);
  }

  async function handleSubmit() {
    setError("");
    if (!title.trim()) {
      setError("Contract title is required.");
      return;
    }
    const validMilestones = milestones.filter((m) => m.description.trim() && m.amount);
    if (!validMilestones.length) {
      setError("At least one milestone with a description and amount is required.");
      return;
    }

    setSubmitting(true);
    const result = await apiRequest<ApiContract>("/api/contracts", {
      method: "POST",
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim(),
        freelancerId: freelancerId || undefined,
        freelancerName: freelancerName || undefined,
        milestones: validMilestones.map((m) => ({
          description: m.description.trim(),
          amount: Number(m.amount),
          deadline: m.deadline || defaultDeadline(7),
        })),
      }),
    });
    setSubmitting(false);

    if (result.success) {
      router.push("/client/contracts");
    } else {
      setError(result.error ?? "Failed to create contract.");
    }
  }

  const currentStep = title && milestones.some((m) => m.description) ? 2 : 1;

  return (
    <AppShell
      role="client"
      title="Create Contract"
      description="Build a milestone contract and fund escrow from a connected wallet."
      requireKyc
    >
      <div className="space-y-6">
        <ContractStepWizard currentStep={currentStep} />

        {error ? (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Contract details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Contract title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="freelancer">Freelancer name</Label>
                <Input
                  id="freelancer"
                  placeholder="Freelancer name"
                  value={freelancerName}
                  readOnly={!!freelancerName}
                  className={freelancerName ? "opacity-70" : ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="scope">Scope</Label>
                <Textarea
                  id="scope"
                  placeholder="Describe the contract scope."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Step 2: Milestone builder</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {milestones.map((milestone, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-4"
                >
                  <p className="mb-3 text-sm font-semibold text-[#3B82F6]">
                    Milestone {index + 1}
                  </p>
                  <div className="grid gap-3">
                    <Input
                      placeholder="Milestone description"
                      aria-label="Milestone description"
                      value={milestone.description}
                      onChange={(e) => updateMilestone(index, "description", e.target.value)}
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        placeholder="0.00 ETH"
                        aria-label="Milestone amount"
                        value={milestone.amount}
                        onChange={(e) => updateMilestone(index, "amount", e.target.value)}
                      />
                      <Input
                        type="date"
                        aria-label="Milestone deadline"
                        value={milestone.deadline}
                        onChange={(e) => updateMilestone(index, "deadline", e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
              <Button variant="secondary" onClick={addMilestone} type="button">
                <Plus className="h-4 w-4" />
                Add milestone
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Step 3: Escrow funding</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-lg border border-white/10 bg-[#0B1120] p-4">
                <p className="text-sm text-slate-500">Wallet address</p>
                <p className="mt-2 break-all font-mono text-sm text-slate-200">
                  Connect wallet to display address
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="eth">ETH amount</Label>
                <Input id="eth" placeholder="0.00" />
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <WalletConnectButton />
                <Button
                  variant="success"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  <Send className="h-4 w-4" />
                  {submitting ? "Creating…" : "Fund Escrow & Create"}
                </Button>
              </div>
              <div className="rounded-lg border border-[#22C55E]/25 bg-[#22C55E]/10 p-4">
                <p className="text-sm font-semibold text-[#86EFAC]">
                  Transaction status: Ready to fund
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
