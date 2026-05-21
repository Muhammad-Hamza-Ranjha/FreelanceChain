"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/EmptyState";
import { UserAvatar } from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { getSession, type AuthSession } from "@/lib/auth";
import { statusLabel, type ApiContract } from "@/lib/client-records";

export default function MessagesIndexPage() {
  const router = useRouter();
  const [contracts, setContracts] = useState<ApiContract[]>([]);
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    getSession().then(setSession);
    apiRequest<{ contracts: ApiContract[] }>("/api/contracts").then((result) => {
      if (result.success) {
        setContracts(result.data.contracts);
      }
    });
  }, []);

  return (
    <main className="min-h-screen bg-[#0F172A] p-4 text-white md:p-6">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="text-xl font-bold text-white">
            FreelanceChain
          </Link>
          <Button size="sm" variant="secondary" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </div>
        <Card className="mt-6 p-5">
          <h1 className="text-2xl font-bold text-white">Messages</h1>
          <p className="mt-2 text-sm text-slate-500">
            Select a real contract conversation.
          </p>
          <div className="mt-6 divide-y divide-white/10">
            {contracts.length ? (
              contracts.map((contract) => {
                const otherParty =
                  session?.role === "client" ? contract.freelancer?.name : contract.client?.name;

                return (
                  <Link
                    key={contract.id}
                    href={`/messages/${contract.id}`}
                    className="flex gap-3 py-4 transition hover:bg-white/[0.04]"
                  >
                    <UserAvatar name={otherParty ?? "User"} />
                    <div>
                      <p className="font-semibold text-white">{contract.title}</p>
                      <p className="text-sm text-slate-500">
                        {otherParty ?? "User"} · {statusLabel(contract.status)}
                      </p>
                    </div>
                  </Link>
                );
              })
            ) : (
              <EmptyState
                title="No conversations"
                description="Conversations are created from real contracts."
              />
            )}
          </div>
        </Card>
      </div>
    </main>
  );
}
