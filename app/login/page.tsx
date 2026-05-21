"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDashboardPath, loginUser } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const result = await loginUser(email, password);

    if (!result.ok) {
      const isConfigurationError =
        result.message.includes("Firebase Firestore is not configured") ||
        result.message.includes("Firebase Admin credentials") ||
        result.message.includes("Login service is unavailable");
      const nextAttempts = isConfigurationError ? failedAttempts : failedAttempts + 1;

      setFailedAttempts(nextAttempts);
      setMessage(result.message);
      setLoading(false);
      return;
    }

    setMessage("");
    setFailedAttempts(0);
    const nextPath = new URLSearchParams(window.location.search).get("next");
    router.push(nextPath && nextPath !== "/login" ? nextPath : getDashboardPath(result.session.role));
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0F172A] px-4 py-10">
      <Card className="w-full max-w-md p-6 md:p-8">
        <Link href="/" className="mb-8 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#3B82F6]">
            <LockKeyhole className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold text-white">FreelanceChain</span>
        </Link>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase text-[#3B82F6]">
            Welcome back
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">Login</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Sign in with the account you created. Admin accounts require an invite
            code and are created through the protected registration API.
          </p>
        </div>

        <form className="grid gap-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="********"
            />
          </div>
          <div className="flex items-center justify-end">
            <Link href="#" className="text-sm font-semibold text-[#3B82F6]">
              Forgot password?
            </Link>
          </div>
          {message ? (
            <div className="rounded-md border border-red-400/25 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-200">
              {message}
              {failedAttempts >= 3 && failedAttempts < 5 ? (
                <span className="mt-1 block text-xs text-red-100">
                  {5 - failedAttempts} attempts left before a short lockout.
                </span>
              ) : null}
            </div>
          ) : null}
          <Button type="submit" size="lg" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
