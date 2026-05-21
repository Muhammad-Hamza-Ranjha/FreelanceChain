"use client";

import { Scale } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";
import { formatEth, statusLabel, type ApiContract } from "@/lib/client-records";

export default function AdminDisputesPage() {
  const [contracts, setContracts] = useState<ApiContract[]>([]);

  useEffect(() => {
    apiRequest<{ contracts: ApiContract[] }>("/api/contracts").then((result) => {
      if (result.success) {
        setContracts(result.data.contracts.filter((contract) => contract.status === "DISPUTED"));
      }
    });
  }, []);

  return (
    <AppShell
      role="admin"
      title="Disputes"
      description="Resolve locked escrow milestones and record admin decisions."
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-[#3B82F6]" />
            Open disputes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {contracts.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>ID</TH>
                  <TH>Contract</TH>
                  <TH>Amount</TH>
                  <TH>Client</TH>
                  <TH>Status</TH>
                  <TH>Action</TH>
                </TR>
              </THead>
              <TBody>
                {contracts.map((contract) => (
                  <TR key={contract.id}>
                    <TD className="font-semibold text-white">{contract.id}</TD>
                    <TD>{contract.title}</TD>
                    <TD>{formatEth(contract.totalAmount)}</TD>
                    <TD>{contract.client?.name ?? "Client"}</TD>
                    <TD>
                      <StatusBadge status={statusLabel(contract.status)} />
                    </TD>
                    <TD>
                      <Button size="sm" variant="secondary">
                        Mediate
                      </Button>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <EmptyState
              title="No open disputes"
              description="Only real disputed contracts will appear here."
            />
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
