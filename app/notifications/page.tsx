"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, CreditCard, MessageSquare, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { getSession, type AuthRole, type AuthSession } from "@/lib/auth";

type Notification = {
  id: string;
  type: "payment" | "milestone" | "alert" | "message";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

const icons = {
  payment: CreditCard,
  milestone: CheckCheck,
  alert: ShieldAlert,
  message: MessageSquare,
};

export default function NotificationsPage() {
  const router = useRouter();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    getSession().then((nextSession) => {
      if (!nextSession) {
        router.replace("/login");
        return;
      }

      setSession(nextSession);
      apiRequest<{ notifications: Notification[] }>("/api/notifications").then((result) => {
        if (result.success) {
          setNotifications(result.data.notifications);
        }
      });
    });
  }, [router]);

  async function markRead() {
    await apiRequest("/api/notifications", { method: "PUT" });
    setNotifications((items) => items.map((item) => ({ ...item, read: true })));
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0B1120] px-4 text-white">
        Loading notifications...
      </main>
    );
  }

  return (
    <AppShell
      role={session.role as AuthRole}
      title="Notifications"
      description="Payment, milestone, fraud, and message activity grouped for quick review."
    >
      <div className="mb-4 flex justify-end">
        <Button variant="secondary" onClick={markRead}>
          <CheckCheck className="h-4 w-4" />
          Mark all read
        </Button>
      </div>
      <div className="grid gap-3">
        {notifications.length ? (
          notifications.map((notification) => {
            const Icon = icons[notification.type] ?? Bell;

            return (
              <Card
                key={notification.id}
                className={`p-4 ${notification.read ? "" : "border-l-4 border-l-[#3B82F6]"}`}
              >
                <div className="flex gap-3">
                  <Icon className="mt-1 h-5 w-5 text-[#3B82F6]" />
                  <div>
                    <p className="font-semibold text-white">{notification.title}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-400">
                      {notification.message}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })
        ) : (
          <Card className="p-8 text-center text-slate-400">
            No notifications yet.
          </Card>
        )}
      </div>
    </AppShell>
  );
}

