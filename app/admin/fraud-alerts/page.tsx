"use client";

import { Filter } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { RiskScoreBar } from "@/components/RiskScoreBar";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";
import { formatDate, statusLabel, type ApiFraudAlert } from "@/lib/client-records";

const filters = ["All", "Pending", "Resolved"];

export default function FraudAlertsPage() {
  const [alerts, setAlerts] = useState<ApiFraudAlert[]>([]);

  useEffect(() => {
    apiRequest<{ alerts: ApiFraudAlert[] }>("/api/admin/fraud-alerts").then((result) => {
      if (result.success) {
        setAlerts(result.data.alerts);
      }
    });
  }, []);

  return (
    <AppShell
      role="admin"
      title="Fraud Alerts"
      description="Prioritize real suspicious behavior with risk scores and review status."
    >
      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-[#3B82F6]" />
            Alert queue
          </CardTitle>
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
          {alerts.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>User</TH>
                  <TH>Risk score</TH>
                  <TH>Pattern</TH>
                  <TH>Date</TH>
                  <TH>Status</TH>
                  <TH>Action</TH>
                </TR>
              </THead>
              <TBody>
                {alerts.map((alert) => (
                  <TR key={alert.id}>
                    <TD className="font-semibold text-white">{alert.user?.name ?? "Unknown user"}</TD>
                    <TD>
                      <RiskScoreBar score={alert.riskScore} />
                    </TD>
                    <TD>{alert.detectedPattern}</TD>
                    <TD>{formatDate(alert.createdAt)}</TD>
                    <TD>
                      <StatusBadge status={statusLabel(alert.status)} />
                    </TD>
                    <TD>
                      <Button size="sm" variant="secondary">
                        Review
                      </Button>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <EmptyState
              title="No fraud alerts"
              description="Real fraud alerts will appear here after the system creates them."
            />
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
