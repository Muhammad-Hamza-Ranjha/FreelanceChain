"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell, MiniBarChart, StatCard } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { formatEth, type ApiContract } from "@/lib/client-records";

export default function AdminReportsPage() {
  const [contracts, setContracts] = useState<ApiContract[]>([]);

  useEffect(() => {
    apiRequest<{ contracts: ApiContract[] }>("/api/contracts").then((result) => {
      if (result.success) {
        setContracts(result.data.contracts);
      }
    });
  }, []);

  const total = contracts.reduce((sum, contract) => sum + contract.totalAmount, 0);
  const average = contracts.length ? total / contracts.length : 0;
  const platform = useMemo(
    () =>
      ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((month) => ({
        month,
        value: 0,
      })),
    [],
  );

  return (
    <AppShell
      role="admin"
      title="Reports"
      description="Monitor real marketplace volume, dispute health, and escrow throughput."
    >
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total Contracts" value={String(contracts.length)} delta="Real contracts" />
        <StatCard label="ETH Transacted" value={formatEth(total)} delta="All contract value" />
        <StatCard label="Avg Order Value" value={formatEth(average)} delta="Current average" />
      </div>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Escrow volume</CardTitle>
        </CardHeader>
        <CardContent>
          <MiniBarChart data={platform} />
        </CardContent>
      </Card>
    </AppShell>
  );
}
