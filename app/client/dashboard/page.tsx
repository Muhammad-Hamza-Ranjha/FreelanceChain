"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell, StatCard } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";
import { formatEth, statusLabel, type ApiContract } from "@/lib/client-records";

export default function ClientDashboardPage() {
  const [contracts, setContracts] = useState<ApiContract[]>([]);

  useEffect(() => {
    apiRequest<{ contracts: ApiContract[] }>("/api/contracts").then((result) => {
      if (result.success) {
        setContracts(result.data.contracts);
      }
    });
  }, []);

  const activeContracts = contracts.filter((contract) =>
    ["DRAFT", "ACTIVE", "DELIVERED"].includes(contract.status),
  );
  const pendingMilestones = contracts.reduce(
    (sum, contract) =>
      sum +
      (contract.milestones ?? []).filter((milestone) => milestone.status !== "APPROVED").length,
    0,
  );
  const totalSpent = contracts.reduce((sum, contract) => sum + contract.totalAmount, 0);

  return (
    <AppShell
      role="client"
      title="Buyer Dashboard"
      description="Monitor active contracts, approvals, spending, and saved freelancer relationships."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Contracts" value={String(activeContracts.length)} delta={`${contracts.length} total`} />
        <StatCard label="Pending Approvals" value={String(pendingMilestones)} delta="Open milestones" />
        <StatCard label="Total Spent" value={formatEth(totalSpent)} delta="All contracts" />
        <StatCard label="Saved Freelancers" value="0" delta="No saved list yet" />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Active contracts</CardTitle>
        </CardHeader>
        <CardContent>
          {contracts.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>Contract</TH>
                  <TH>Freelancer</TH>
                  <TH>Amount</TH>
                  <TH>Milestone progress</TH>
                  <TH>Status</TH>
                  <TH>Action</TH>
                </TR>
              </THead>
              <TBody>
                {contracts.map((contract) => {
                  const progress = contract.progress ?? 0;

                  return (
                    <TR key={contract.id}>
                      <TD>
                        <p className="font-semibold text-white">{contract.id}</p>
                        <p className="text-sm text-slate-500">{contract.title}</p>
                      </TD>
                      <TD>{contract.freelancer?.name ?? "Freelancer"}</TD>
                      <TD>{formatEth(contract.totalAmount)}</TD>
                      <TD>
                        <div className="flex min-w-44 items-center gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-[#22C55E]"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-sm font-semibold text-slate-300">
                            {progress}%
                          </span>
                        </div>
                      </TD>
                      <TD>
                        <StatusBadge status={statusLabel(contract.status)} />
                      </TD>
                      <TD>
                        <Link href={`/client/contracts/${contract.id}`}>
                          <Button size="sm" variant="secondary">
                            Open
                            <ArrowUpRight className="h-4 w-4" />
                          </Button>
                        </Link>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          ) : (
            <EmptyState
              title="No contracts yet"
              description="Create a contract with a real freelancer to begin escrow work."
            />
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
