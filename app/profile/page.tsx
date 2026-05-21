"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getProfilePath, getSession } from "@/lib/auth";

export default function SharedProfilePage() {
  const router = useRouter();

  useEffect(() => {
    getSession().then((session) => {
      if (!session) {
        router.replace("/login");
        return;
      }

      router.replace(getProfilePath(session.role));
    });
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B1120] px-4 text-white">
      <div className="rounded-xl border border-white/10 bg-white/[0.06] px-5 py-4 text-sm font-semibold text-slate-300">
        Opening your profile...
      </div>
    </main>
  );
}

