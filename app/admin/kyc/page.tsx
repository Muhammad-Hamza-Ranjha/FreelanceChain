"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";
import type { PublicUser } from "@/types";

export default function KycReviewPage() {
  const [users, setUsers] = useState<PublicUser[]>([]);

  useEffect(() => {
    apiRequest<{ users: PublicUser[] }>("/api/admin/kyc").then((result) => {
      if (result.success) {
        setUsers(result.data.users);
      }
    });
  }, []);

  async function reviewUser(userId: string, decision: "approve" | "reject") {
    await apiRequest(`/api/admin/kyc/${userId}/review`, {
      method: "PUT",
      body: JSON.stringify({ decision }),
    });
    setUsers((items) => items.filter((user) => user.id !== userId));
  }

  return (
    <AppShell
      role="admin"
      title="KYC Review"
      description="Approve or reject submitted identity checks."
    >
      <Card>
        <CardHeader>
          <CardTitle>Verification queue</CardTitle>
        </CardHeader>
        <CardContent>
          {users.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>User name</TH>
                  <TH>Email</TH>
                  <TH>Role</TH>
                  <TH>Submitted date</TH>
                  <TH>Document type</TH>
                  <TH>Actions</TH>
                </TR>
              </THead>
              <TBody>
                {users.map((user) => (
                  <TR key={user.id}>
                    <TD className="font-semibold text-white">{user.name}</TD>
                    <TD>{user.email}</TD>
                    <TD className="capitalize">{user.role}</TD>
                    <TD>Awaiting review</TD>
                    <TD>Identity document</TD>
                    <TD>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => reviewUser(user.id, "approve")}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => reviewUser(user.id, "reject")}
                        >
                          <XCircle className="h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <div className="rounded-lg border border-dashed border-white/15 bg-white/[0.04] p-8 text-center">
              <p className="font-semibold text-white">No pending KYC submissions</p>
              <p className="mt-2 text-sm text-slate-500">
                Newly registered accounts will appear here until they are approved.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}

