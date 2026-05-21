"use client";

import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { Button, buttonClassName } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";
import { formatEth, statusLabel, type ApiContract } from "@/lib/client-records";

export default function ClientContractsPage() {
  const [contracts, setContracts] = useState<ApiContract[]>([]);

  useEffect(() => {
    apiRequest<{ contracts: ApiContract[] }>("/api/contracts").then((result) => {
      if (result.success) {
        setContracts(result.data.contracts);
      }
    });
  }, []);

  return (
    <AppShell
      role="client"
      title="Contracts"
      description="Manage active, delivered, and disputed escrow contracts."
    >
      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <CardTitle>Contract list</CardTitle>
          <Link href="/client/contracts/create" className={buttonClassName({})}>
            <PlusCircle className="h-4 w-4" />
            New Contract
          </Link>
        </CardHeader>
        <CardContent>
          {contracts.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>Contract</TH>
                  <TH>Freelancer</TH>
                  <TH>Amount</TH>
                  <TH>Progress</TH>
                  <TH>Status</TH>
                  <TH>Action</TH>
                </TR>
              </THead>
              <TBody>
                {contracts.map((contract) => (
                  <TR key={contract.id}>
                    <TD>
                      <p className="font-semibold text-white">{contract.id}</p>
                      <p className="text-sm text-slate-500">{contract.title}</p>
                    </TD>
                    <TD>{contract.freelancer?.name ?? "Freelancer"}</TD>
                    <TD>{formatEth(contract.totalAmount)}</TD>
                    <TD>{contract.progress ?? 0}%</TD>
                    <TD>
                      <StatusBadge status={statusLabel(contract.status)} />
                    </TD>
                    <TD>
                      <Link href={`/client/contracts/${contract.id}`}>
                        <Button size="sm" variant="secondary">
                          View
                        </Button>
                      </Link>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <EmptyState
              title="No contracts yet"
              description="Create a contract to start real escrow-backed work."
            />
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
