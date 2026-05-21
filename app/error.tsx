"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B1120] px-4 text-white">
      <div className="max-w-lg rounded-xl border border-white/10 bg-white/[0.06] p-6 text-center">
        <p className="text-sm font-semibold uppercase text-red-300">Something failed</p>
        <h1 className="mt-3 text-3xl font-bold">FreelanceChain hit an error</h1>
        <p className="mt-4 text-sm leading-6 text-slate-400">
          {error.message || "Try again and the app will reload this section."}
        </p>
        <Button className="mt-6" onClick={reset}>
          Try again
        </Button>
      </div>
    </main>
  );
}

