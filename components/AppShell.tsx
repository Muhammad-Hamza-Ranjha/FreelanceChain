"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  BriefcaseBusiness,
  ClipboardList,
  FileCheck2,
  Gauge,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Scale,
  Search,
  ShieldAlert,
  Star,
  Store,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  AuthRole,
  AuthSession,
  getDashboardPath,
  getSession,
  logoutUser,
} from "@/lib/auth";

type Role = "freelancer" | "client" | "admin";

const nav = {
  freelancer: [
    { label: "Dashboard", href: "/freelancer/dashboard", icon: LayoutDashboard },
    { label: "My Gigs", href: "/freelancer/gigs", icon: Store },
    { label: "Orders", href: "/freelancer/orders", icon: ClipboardList },
    { label: "Messages", href: "/messages", icon: MessageSquare },
    { label: "Earnings", href: "/freelancer/earnings", icon: WalletCards },
    { label: "Profile", href: "/freelancer/profile", icon: UserRound },
  ],
  client: [
    { label: "Dashboard", href: "/client/dashboard", icon: LayoutDashboard },
    { label: "Browse", href: "/client/marketplace", icon: Search },
    { label: "Contracts", href: "/client/contracts", icon: BriefcaseBusiness },
    { label: "Messages", href: "/messages", icon: MessageSquare },
    { label: "Reviews", href: "/client/reviews", icon: Star },
    { label: "Profile", href: "/client/profile", icon: UserRound },
  ],
  admin: [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "KYC Queue", href: "/admin/kyc", icon: FileCheck2 },
    { label: "Fraud Alerts", href: "/admin/fraud-alerts", icon: ShieldAlert },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Disputes", href: "/admin/disputes", icon: Scale },
    { label: "Reports", href: "/admin/reports", icon: BarChart3 },
    { label: "Profile", href: "/admin/profile", icon: UserRound },
  ],
};

const roleLabels = {
  freelancer: "Freelancer",
  client: "Client",
  admin: "Admin",
};

const authRoles: Record<Role, AuthRole> = {
  freelancer: "freelancer",
  client: "client",
  admin: "admin",
};

export function AppShell({
  role,
  title,
  description,
  children,
  requireKyc = false,
}: {
  role: Role;
  title: string;
  description?: string;
  children: React.ReactNode;
  requireKyc?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    let active = true;
    const expectedRole = authRoles[role];

    getSession().then((currentSession) => {
      if (!active) {
        return;
      }

      if (!currentSession) {
        router.replace("/login");
        return;
      }

      if (currentSession.role !== expectedRole) {
        router.replace(getDashboardPath(currentSession.role));
        return;
      }

      if (requireKyc && currentSession.role !== "admin" && currentSession.kycStatus !== "VERIFIED") {
        router.replace("/kyc");
        return;
      }

      setSession(currentSession);
    });

    return () => {
      active = false;
    };
  }, [pathname, role, router, requireKyc]);

  async function handleLogout() {
    await logoutUser();
    setSession(null);
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#0F172A]">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(59,130,246,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.05)_1px,transparent_1px)] bg-[size:48px_48px] opacity-40" />
      <div className="mx-auto flex w-full max-w-[1500px] flex-col lg:flex-row">
        <aside className="relative z-10 border-b border-white/10 bg-[#0B1120]/95 p-4 backdrop-blur lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r">
          <Link href="/" className="flex items-center gap-3 px-2 py-2">
            <span className="motion-float flex h-10 w-10 items-center justify-center rounded-md bg-[#3B82F6] shadow-[0_0_34px_rgba(59,130,246,0.35)]">
              <Gauge className="h-5 w-5 text-white" />
            </span>
            <div>
              <p className="text-lg font-bold text-white">FreelanceChain</p>
              <p className="text-xs text-slate-500">{roleLabels[role]} portal</p>
            </div>
          </Link>

          <nav className="mt-6 grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
            {nav[role].map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "motion-nav-item relative flex items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white",
                    isActive &&
                      "bg-[#3B82F6]/14 text-white shadow-[inset_3px_0_0_#3B82F6]",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 text-[#3B82F6]",
                      isActive && "motion-pulse",
                    )}
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Card className="mt-6 p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="motion-pulse h-5 w-5 text-[#22C55E]" />
              <div>
                <p className="text-sm font-semibold text-white">Escrow active</p>
                <p className="text-xs text-slate-500">0 failed releases this week</p>
              </div>
            </div>
          </Card>

          <Card className="mt-4 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {session?.fullName ?? "Guest user"}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {session?.email ?? "Not signed in"}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="motion-button flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                aria-label="Log out"
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </Card>
        </aside>

        <main className="motion-page relative z-10 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <header className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold uppercase text-[#3B82F6]">
                {roleLabels[role]}
              </p>
              <h1 className="mt-2 text-3xl font-bold text-white drop-shadow-[0_0_24px_rgba(59,130,246,0.12)] md:text-4xl">
                {title}
              </h1>
              {description ? (
                <p className="mt-2 max-w-2xl text-slate-400">{description}</p>
              ) : null}
            </div>
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  delta,
  className,
}: {
  label: string;
  value: string;
  delta: string;
  className?: string;
}) {
  return (
    <Card className={cn("group p-5", className)}>
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-3 text-3xl font-bold text-white transition-transform duration-200 group-hover:scale-[1.03]">
        {value}
      </p>
      <p className="mt-2 text-sm text-[#22C55E]">{delta}</p>
    </Card>
  );
}

export function MiniBarChart({
  data,
}: {
  data: Array<{ month: string; value: number }>;
}) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="flex h-72 items-end gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-4">
      {data.map((item, index) => (
        <div key={item.month} className="flex h-full flex-1 flex-col justify-end gap-3">
          <div
            className="motion-bar rounded-t-md bg-[#3B82F6] shadow-[0_0_22px_rgba(59,130,246,0.22)] transition-all duration-200 hover:bg-[#60A5FA]"
            style={{
              animationDelay: `${index * 80}ms`,
              height: `${(item.value / max) * 100}%`,
            }}
          />
          <div className="text-center">
            <p className="text-xs text-slate-500">{item.month}</p>
            <p className="text-xs font-semibold text-slate-300">{item.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
