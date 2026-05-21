"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthRole, getDashboardPath, registerUser } from "@/lib/auth";

const roles = [
  {
    name: "Freelancer",
    icon: UserRound,
    text: "Offer services and receive escrow payments.",
  },
  {
    name: "Client",
    icon: UsersRound,
    text: "Hire skilled talent and approve milestone releases.",
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const selectedRole = String(formData.get("role") ?? "freelancer");
    const role: AuthRole = selectedRole === "client" ? "client" : "freelancer";
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (password !== confirmPassword) {
      setMessage("Passwords must match.");
      setLoading(false);
      return;
    }

    const result = await registerUser({
      fullName: String(formData.get("fullName") ?? ""),
      email: String(formData.get("email") ?? ""),
      password,
      role,
    });

    if (!result.ok) {
      setMessage(result.message);
      setLoading(false);
      return;
    }

    setMessage("");
    router.push(getDashboardPath(result.session.role));
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#0F172A] px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="mb-8 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#3B82F6]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold text-white">FreelanceChain</span>
        </Link>

        <Card className="p-6 md:p-8">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase text-[#3B82F6]">
              Create account
            </p>
            <h1 className="mt-2 text-3xl font-bold text-white">Register</h1>
            <p className="mt-2 text-sm text-slate-400">
              Admin accounts are invite-only and cannot be created from this form.
            </p>
          </div>

          <form className="grid gap-6" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" name="fullName" placeholder="Amina Walker" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 8 characters"
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Repeat password"
                />
              </div>
            </div>

            <div>
              <Label>Role</Label>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {roles.map((role) => {
                  const Icon = role.icon;

                  return (
                    <label
                      key={role.name}
                      className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.05] p-4 transition hover:border-[#3B82F6]/70 hover:bg-[#3B82F6]/10 has-[:checked]:border-[#3B82F6] has-[:checked]:bg-[#3B82F6]/10"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <Icon className="h-8 w-8 text-[#3B82F6]" />
                        <div className="flex items-center gap-2">
                          <input
                            className="peer h-4 w-4 accent-[#3B82F6]"
                            type="radio"
                            name="role"
                            value={role.name.toLowerCase()}
                            defaultChecked={role.name === "Freelancer"}
                          />
                          <span className="hidden items-center gap-1 rounded-md bg-[#22C55E]/15 px-2 py-1 text-xs font-bold text-[#86EFAC] peer-checked:inline-flex">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Selected
                          </span>
                        </div>
                      </div>
                      <p className="mt-4 font-bold text-white">{role.name}</p>
                      <p className="mt-2 text-sm leading-6 text-slate-400">
                        {role.text}
                      </p>
                    </label>
                  );
                })}
              </div>
            </div>

            {message ? (
              <div className="rounded-md border border-red-400/25 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-200">
                {message}
              </div>
            ) : null}

            <Button type="submit" size="lg" className="w-full md:w-auto" disabled={loading}>
              {loading ? "Creating..." : "Create account"}
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
