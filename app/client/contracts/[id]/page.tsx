"use client";

import { MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { MilestoneRow } from "@/components/MilestoneRow";
import { StatusBadge } from "@/components/StatusBadge";
import { UserAvatar } from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import { formatEth, statusLabel, type ApiContract } from "@/lib/client-records";

type PageProps = {
  params: {
    id: string;
  };
};

function truncateHash(hash?: string) {
  if (!hash) {
    return "Not funded";
  }

  return `${hash.slice(0, 8)}...${hash.slice(-6)}`;
}

export default function ActiveContractPage({ params }: PageProps) {
  const [contract, setContract] = useState<ApiContract | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    apiRequest<ApiContract>(`/api/contracts/${params.id}`).then((result) => {
      if (result.success) {
        setContract(result.data);
      }
      setLoaded(true);
    });
  }, [params.id]);

  return (
    <AppShell
      role="client"
      title={contract?.title ?? "Contract"}
      description="Approve completed work, raise disputes, and keep contract messages in one place."
    >
      {!loaded ? null : contract ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <Card>
              <CardContent className="grid gap-5 p-5 md:grid-cols-4">
                <div>
                  <p className="text-sm text-slate-500">Parties</p>
                  <p className="mt-1 font-semibold text-white">
                    {contract.client?.name ?? "Client"} / {contract.freelancer?.name ?? "Freelancer"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Total amount</p>
                  <p className="mt-1 font-semibold text-white">{formatEth(contract.totalAmount)}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Blockchain tx hash</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-white">
                    {truncateHash(contract.blockchainTxHash)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Status</p>
                  <div className="mt-1">
                    <StatusBadge status={statusLabel(contract.status)} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Milestones</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {contract.milestones?.length ? (
                  contract.milestones.map((milestone) => (
                    <MilestoneRow
                      key={milestone.id}
                      description={milestone.description}
                      amount={formatEth(milestone.amount)}
                      deadline={milestone.deadline}
                      status={statusLabel(milestone.status)}
                    />
                  ))
                ) : (
                  <div className="p-5">
                    <EmptyState title="No milestones" description="Milestones will appear after this contract is created." />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-[#3B82F6]" />
                Messages
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {contract.messages?.length ? (
                contract.messages.map((message) => (
                  <div key={message.id} className="flex items-start gap-3">
                    <UserAvatar name={message.sender?.name ?? "User"} className="h-8 w-8 text-xs" />
                    <div className="rounded-lg bg-white/[0.06] p-3">
                      <p className="text-xs font-semibold text-[#3B82F6]">
                        {message.sender?.name ?? "User"}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-300">
                        {message.content}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState title="No messages yet" description="Contract messages will appear here." />
              )}
              <div className="flex gap-2">
                <Input placeholder="Write a message" />
                <Button>Send</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <EmptyState
          title="Contract not found"
          description="This contract does not exist in Firebase or you do not have access to it."
        />
      )}
    </AppShell>
  );
}
