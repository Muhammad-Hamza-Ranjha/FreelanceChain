"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppShell, MiniBarChart, StatCard } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";
import { formatEth, statusLabel, type ApiContract, type ApiGig } from "@/lib/client-records";

export default function FreelancerDashboardPage() {
  const [gigs, setGigs] = useState<ApiGig[]>([]);
  const [contracts, setContracts] = useState<ApiContract[]>([]);

  useEffect(() => {
    apiRequest<{ gigs: ApiGig[] }>("/api/gigs").then((result) => {
      if (result.success) {
        setGigs(result.data.gigs);
      }
    });
    apiRequest<{ contracts: ApiContract[] }>("/api/contracts").then((result) => {
      if (result.success) {
        setContracts(result.data.contracts);
      }
    });
  }, []);

  const approvedMilestoneTotal = contracts.reduce(
    (sum, contract) =>
      sum +
      (contract.milestones ?? [])
        .filter((milestone) => milestone.status === "APPROVED")
        .reduce((milestoneSum, milestone) => milestoneSum + Number(milestone.amount), 0),
    0,
  );
  const activeContracts = contracts.filter((contract) =>
    ["DRAFT", "ACTIVE", "DELIVERED"].includes(contract.status),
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
      title="Seller Dashboard"
      description="Track real gigs, escrow-backed orders, earnings, and delivery quality."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Gigs"
          value={String(gigs.filter((gig) => gig.status === "ACTIVE").length)}
          delta={`${gigs.length} total gigs`}
        />
        <StatCard
          label="Pending Orders"
          value={String(activeContracts.length)}
          delta={`${contracts.length} total contracts`}
        />
        <StatCard
          label="Total Earnings"
          value={formatEth(approvedMilestoneTotal)}
          delta="Approved milestones"
        />
        <StatCard label="Rating" value="0.0" delta="No reviews yet" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Recent orders</CardTitle>
          </CardHeader>
          <CardContent>
            {contracts.length ? (
              <Table>
                <THead>
                  <TR>
                    <TH>Order ID</TH>
                    <TH>Client</TH>
                    <TH>Amount</TH>
                    <TH>Status</TH>
                    <TH>Action</TH>
                  </TR>
                </THead>
                <TBody>
                  {contracts.slice(0, 5).map((contract) => (
                    <TR key={contract.id}>
                      <TD className="font-semibold text-white">{contract.id}</TD>
                      <TD>{contract.client?.name ?? "Client"}</TD>
                      <TD>{formatEth(contract.totalAmount)}</TD>
                      <TD>
                        <StatusBadge status={statusLabel(contract.status)} />
                      </TD>
                      <TD>
                        <Link href={`/messages/${contract.id}`}>
                          <Button size="sm" variant="secondary">
                            Open
                            <ArrowUpRight className="h-4 w-4" />
                          </Button>
                        </Link>
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            ) : (
              <EmptyState
                title="No orders yet"
                description="Client contracts will appear here after real buyers hire you."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <MiniBarChart data={chartData} />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
