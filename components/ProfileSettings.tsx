"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, KeyRound, UserRound, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/api";
import {
  AuthRole,
  AuthSession,
  connectWalletToCurrentUser,
  getSession,
  updateCurrentUserPassword,
  updateCurrentUserProfile,
} from "@/lib/auth";
import type { PublicUser } from "@/types";

const roleLabels: Record<AuthRole, string> = {
  freelancer: "Freelancer",
  client: "Client",
  admin: "Admin",
};

export function ProfileSettings({ role }: { role: AuthRole }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [walletMessage, setWalletMessage] = useState("");
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");

  useEffect(() => {
    getSession().then((currentSession) => {
      setSession(currentSession);
      setFullName(currentSession?.fullName ?? "");

      if (currentSession) {
        apiRequest<PublicUser>("/api/users/me").then((result) => {
          if (result.success) {
            setBio(result.data.bio ?? "");
            setSkills(result.data.skills.join(", "));
          }
        });
      }
    });
  }, []);

  async function handleProfileSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await updateCurrentUserProfile({
      fullName,
      bio,
      skills: skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    });

    if (!result.ok) {
      setProfileMessage(result.message);
      return;
    }

    setSession(result.session);
    setProfileMessage("Profile updated.");
  }

  async function handlePasswordSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const result = await updateCurrentUserPassword(
      String(formData.get("currentPassword") ?? ""),
      String(formData.get("newPassword") ?? ""),
    );

    setPasswordMessage(result.message);

    if (result.ok) {
      form.reset();
    }
  }

  async function handleWalletConnect() {
    const result = await connectWalletToCurrentUser();

    if (!result.ok) {
      setWalletMessage(result.message);
      return;
    }

    setSession(result.session);
    setWalletMessage("Wallet connected.");
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserRound className="h-5 w-5 text-[#3B82F6]" />
            Profile settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={handleProfileSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  value={session?.email ?? ""}
                  readOnly
                  className="text-slate-400"
                />
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
              <p className="text-sm text-slate-500">Current role</p>
              <p className="mt-1 text-lg font-bold text-white">{roleLabels[role]}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Input
                id="bio"
                name="bio"
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder="Short profile bio"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="skills">Skills</Label>
              <Input
                id="skills"
                name="skills"
                value={skills}
                onChange={(event) => setSkills(event.target.value)}
                placeholder="Solidity, Next.js, UI, Security"
              />
            </div>
            {profileMessage ? (
              <p className="text-sm font-semibold text-[#22C55E]">{profileMessage}</p>
            ) : null}
            <Button type="submit" className="w-full md:w-fit">
              Save profile
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <WalletCards className="h-5 w-5 text-[#3B82F6]" />
              Wallet
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-white/10 bg-[#0B1120] p-4">
              <p className="text-sm text-slate-500">Connected wallet</p>
              <p className="mt-2 break-all font-mono text-sm text-slate-200">
                {session?.walletAddress ?? "No wallet connected"}
              </p>
            </div>
            {walletMessage ? (
              <p className="flex items-center gap-2 text-sm font-semibold text-[#22C55E]">
                <CheckCircle2 className="h-4 w-4" />
                {walletMessage}
              </p>
            ) : null}
            <Button onClick={handleWalletConnect} variant="secondary" className="w-full">
              <WalletCards className="h-4 w-4" />
              Connect Wallet
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#3B82F6]" />
              Change password
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handlePasswordSubmit}>
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current password</Label>
                <Input
                  id="currentPassword"
                  name="currentPassword"
                  type="password"
                  placeholder="Current password"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New password</Label>
                <Input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  placeholder="At least 8 characters"
                />
              </div>
              {passwordMessage ? (
                <p className="text-sm font-semibold text-[#22C55E]">
                  {passwordMessage}
                </p>
              ) : null}
              <Button type="submit" className="w-full">
                Update password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
