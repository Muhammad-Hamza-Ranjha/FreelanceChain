"use client";

import { Banknote, Download, WalletCards } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppShell, MiniBarChart, StatCard } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { getSession, type AuthSession } from "@/lib/auth";
import { formatEth, type ApiContract } from "@/lib/client-records";

export default function FreelancerEarningsPage() {
  const [contracts, setContracts] = useState<ApiContract[]>([]);
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    getSession().then(setSession);
    apiRequest<{ contracts: ApiContract[] }>("/api/contracts").then((result) => {
      if (result.success) {
        setContracts(result.data.contracts);
      }
    });
  }, []);

  const approved = contracts.reduce(
    (sum, contract) =>
      sum +
      (contract.milestones ?? [])
        .filter((milestone) => milestone.status === "APPROVED")
        .reduce((milestoneSum, milestone) => milestoneSum + Number(milestone.amount), 0),
    0,
  );
  const locked = contracts.reduce(
    (sum, contract) =>
      sum +
      (contract.milestones ?? [])
        .filter((milestone) => milestone.status !== "APPROVED")
        .reduce((milestoneSum, milestone) => milestoneSum + Number(milestone.amount), 0),
    0,
  );
  const chartData = useMemo(
    () =>
      ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((month) => ({
        month,
        value: 0,
      })),
    [],
  );

  return (
    <AppShell
      role="freelancer"
      title="Earnings"
      description="Review real ETH earnings and prepare escrow withdrawals."
    >
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Available" value={formatEth(approved)} delta="Approved milestones" />
        <StatCard label="Locked Escrow" value={formatEth(locked)} delta="Pending milestones" />
        <StatCard label="Withdrawn" value={formatEth(0)} delta="No withdrawals yet" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Last 6 months</CardTitle>
          </CardHeader>
          <CardContent>
            <MiniBarChart data={chartData} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Withdraw</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {session?.walletAddress ? (
              <div className="rounded-lg border border-white/10 bg-[#0B1120] p-4">
                <WalletCards className="mb-4 h-7 w-7 text-[#22C55E]" />
                <p className="text-sm text-slate-500">Connected wallet</p>
                <p className="mt-2 break-all font-mono text-sm text-white">
                  {session.walletAddress}
                </p>
              </div>
            ) : (
              <EmptyState
                title="No wallet connected"
                description="Connect your wallet from the profile page before withdrawing."
              />
            )}
            <Button className="w-full" disabled={!session?.walletAddress}>
              <Banknote className="h-4 w-4" />
              Withdraw Earnings
            </Button>
            <Button className="w-full" variant="secondary">
              <Download className="h-4 w-4" />
              Export Statement
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
