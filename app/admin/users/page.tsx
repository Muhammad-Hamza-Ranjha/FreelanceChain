"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { RiskScoreBar } from "@/components/RiskScoreBar";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";
import type { PublicUser } from "@/types";

const roleLabels = {
  admin: "Admin",
  client: "Client",
  freelancer: "Freelancer",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<PublicUser[]>([]);

  useEffect(() => {
    apiRequest<{ users: PublicUser[] }>("/api/admin/users").then((result) => {
      if (result.success) {
        setUsers(result.data.users);
      }
    });
  }, []);

  return (
    <AppShell
      role="admin"
      title="Users"
      description="Audit platform accounts, KYC state, and fraud risk scores."
    >
      <Card>
        <CardHeader>
          <CardTitle>User directory</CardTitle>
        </CardHeader>
        <CardContent>
          {users.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>User</TH>
                  <TH>Email</TH>
                  <TH>Role</TH>
                  <TH>KYC</TH>
                  <TH>Risk</TH>
                  <TH>Action</TH>
                </TR>
              </THead>
              <TBody>
                {users.map((user) => (
                  <TR key={user.id}>
                    <TD className="font-semibold text-white">{user.name}</TD>
                    <TD>{user.email}</TD>
                    <TD>{roleLabels[user.role]}</TD>
                    <TD>
                      <StatusBadge status={user.kycStatus} />
                    </TD>
                    <TD>
                      <RiskScoreBar score={user.fraudScore} />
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
            <div className="rounded-lg border border-dashed border-white/15 bg-white/[0.04] p-8 text-center">
              <p className="font-semibold text-white">No registered users yet</p>
              <p className="mt-2 text-sm text-slate-500">
                Accounts will appear here after real users register.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}

