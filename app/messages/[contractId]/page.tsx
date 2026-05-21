"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Paperclip, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { UserAvatar } from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import { getSession, type AuthSession } from "@/lib/auth";
import { formatEth, statusLabel, type ApiContract } from "@/lib/client-records";
import { cn } from "@/lib/utils";

type PageProps = {
  params: {
    contractId: string;
  };
};

type MessageRecord = {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
  sender?: {
    name: string;
    avatar?: string;
  } | null;
};

export default function MessagesPage({ params }: PageProps) {
  const router = useRouter();
  const [contracts, setContracts] = useState<ApiContract[]>([]);
  const [contract, setContract] = useState<ApiContract | null>(null);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getSession().then(setSession);
    apiRequest<{ contracts: ApiContract[] }>("/api/contracts").then((result) => {
      if (result.success) {
        setContracts(result.data.contracts);
      }
    });
    apiRequest<{ contract: ApiContract; messages: MessageRecord[] }>(
      `/api/messages/${params.contractId}`,
    ).then((result) => {
      if (result.success) {
        setContract(result.data.contract);
        setMessages(result.data.messages);
      }
      setLoaded(true);
    });
  }, [params.contractId]);

  return (
    <main className="min-h-screen bg-[#0F172A] p-4 text-white md:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-48px)] max-w-7xl overflow-hidden rounded-lg border border-white/10 bg-[#0B1120] lg:grid-cols-[330px_1fr]">
        <aside className="border-b border-white/10 lg:border-b-0 lg:border-r">
          <div className="border-b border-white/10 p-5">
            <div className="flex items-center justify-between gap-3">
              <Link href="/" className="text-xl font-bold text-white">
                FreelanceChain
              </Link>
              <Button size="sm" variant="secondary" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            </div>
            <p className="mt-2 text-sm text-slate-500">Messages</p>
          </div>
          <div className="divide-y divide-white/10">
            {contracts.length ? (
              contracts.map((item) => {
                const active = item.id === params.contractId;
                const otherParty =
                  session?.role === "client" ? item.freelancer?.name : item.client?.name;

                return (
                  <Link
                    key={item.id}
                    href={`/messages/${item.id}`}
                    className={cn(
                      "flex gap-3 p-4 transition hover:bg-white/[0.06]",
                      active && "bg-[#3B82F6]/10",
                    )}
                  >
                    <UserAvatar name={otherParty ?? "User"} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-white">
                        {otherParty ?? "User"}
                      </p>
                      <p className="mt-1 truncate text-sm text-slate-500">
                        {item.title}
                      </p>
                      <p className="mt-1 truncate text-sm text-slate-400">
                        {statusLabel(item.status)}
                      </p>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="p-4 text-sm text-slate-500">No conversations yet.</div>
            )}
          </div>
        </aside>

        <section className="flex min-h-[720px] flex-col">
          {!loaded ? null : contract ? (
            <>
              <div className="border-b border-white/10 p-5">
                <Card className="grid gap-4 p-4 md:grid-cols-4 md:items-center">
                  <div>
                    <p className="text-sm text-slate-500">Contract</p>
                    <p className="font-semibold text-white">{contract.title}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Parties</p>
                    <p className="font-semibold text-white">
                      {contract.client?.name ?? "Client"} / {contract.freelancer?.name ?? "Freelancer"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Escrow</p>
                    <p className="font-semibold text-[#22C55E]">{formatEth(contract.totalAmount)}</p>
                  </div>
                  <div>
                    <StatusBadge status={statusLabel(contract.status)} />
                  </div>
                </Card>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {messages.length ? (
                  messages.map((message) => {
                    const mine = message.senderId === session?.userId;

                    return (
                      <div
                        key={message.id}
                        className={cn("flex gap-3", mine && "justify-end")}
                      >
                        {!mine ? (
                          <UserAvatar name={message.sender?.name ?? "User"} className="h-9 w-9 text-xs" />
                        ) : null}
                        <div
                          className={cn(
                            "max-w-[75%] rounded-lg px-4 py-3",
                            mine ? "bg-[#3B82F6] text-white" : "bg-white/[0.07] text-slate-200",
                          )}
                        >
                          <p className="text-xs font-semibold opacity-80">
                            {message.sender?.name ?? "User"}
                          </p>
                          <p className="mt-1 leading-7">{message.content}</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <EmptyState title="No messages yet" description="Start the real contract conversation below." />
                )}
              </div>

              <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="secondary"
                    aria-label="Attach file"
                    title="Attach file"
                  >
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Input placeholder="Type a message" />
                  <Button aria-label="Send message">
                    <Send className="h-4 w-4" />
                    Send
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="p-5">
              <EmptyState
                title="Conversation not found"
                description="This contract conversation does not exist in Firebase or you do not have access."
              />
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
