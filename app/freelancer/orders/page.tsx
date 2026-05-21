"use client";

import { UploadCloud } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";
import { formatDate, formatEth, statusLabel, type ApiContract } from "@/lib/client-records";

const filters = ["All", "Active", "Delivered", "Completed", "Disputed"];

export default function FreelancerOrdersPage() {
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
      role="freelancer"
      title="Orders"
      description="Deliver active orders, upload evidence, and track escrow-backed progress."
    >
      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <CardTitle>Order queue</CardTitle>
          <div className="flex flex-wrap gap-2">
            {filters.map((filter, index) => (
              <Button
                key={filter}
                size="sm"
                variant={index === 0 ? "primary" : "secondary"}
              >
                {filter}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {contracts.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>Order ID</TH>
                  <TH>Client</TH>
                  <TH>Contract</TH>
                  <TH>Amount</TH>
                  <TH>Deadline</TH>
                  <TH>Progress</TH>
                  <TH>Status</TH>
                  <TH>Action</TH>
                </TR>
              </THead>
              <TBody>
                {contracts.map((contract) => {
                  const milestones = contract.milestones ?? [];
                  const completed = milestones.filter(
                    (milestone) => milestone.status === "APPROVED",
                  ).length;
                  const progress = milestones.length
                    ? Math.round((completed / milestones.length) * 100)
                    : 0;

                  return (
                    <TR key={contract.id}>
                      <TD className="font-semibold text-white">{contract.id}</TD>
                      <TD>{contract.client?.name ?? "Client"}</TD>
                      <TD>{contract.title}</TD>
                      <TD>{formatEth(contract.totalAmount)}</TD>
                      <TD>{formatDate(milestones[0]?.deadline)}</TD>
                      <TD>
                        <div className="h-2 w-32 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#3B82F6]"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </TD>
                      <TD>
                        <StatusBadge status={statusLabel(contract.status)} />
                      </TD>
                      <TD>
                        <Button size="sm" variant="secondary">
                          <UploadCloud className="h-4 w-4" />
                          Deliver
                        </Button>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          ) : (
            <EmptyState
              title="No orders yet"
              description="Real client contracts will appear here after buyers hire you."
            />
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
