"use client";

import { Send } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";
import { formatEth, statusLabel, type ApiProposal } from "@/lib/client-records";

export default function FreelancerProposalsPage() {
  const [proposals, setProposals] = useState<ApiProposal[]>([]);

  useEffect(() => {
    apiRequest<{ proposals: ApiProposal[] }>("/api/proposals").then((result) => {
      if (result.success) {
        setProposals(result.data.proposals);
      }
    });
  }, []);

  return (
    <AppShell
      role="freelancer"
      title="Proposals"
      description="Track custom offers sent to real clients and convert accepted proposals into contracts."
    >
      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <CardTitle>Sent proposals</CardTitle>
          <Button>
            <Send className="h-4 w-4" />
            New Proposal
          </Button>
        </CardHeader>
        <CardContent>
          {proposals.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>ID</TH>
                  <TH>Title</TH>
                  <TH>Client ID</TH>
                  <TH>Amount</TH>
                  <TH>Status</TH>
                  <TH>Action</TH>
                </TR>
              </THead>
              <TBody>
                {proposals.map((proposal) => (
                  <TR key={proposal.id}>
                    <TD className="font-semibold text-white">{proposal.id}</TD>
                    <TD>{proposal.title}</TD>
                    <TD>{proposal.clientId}</TD>
                    <TD>{formatEth(proposal.amount)}</TD>
                    <TD>
                      <StatusBadge status={statusLabel(proposal.status)} />
                    </TD>
                    <TD>
                      <Button size="sm" variant="secondary">
                        Open
                      </Button>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <EmptyState
              title="No proposals yet"
              description="Proposals will appear here after you send real custom offers."
            />
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
