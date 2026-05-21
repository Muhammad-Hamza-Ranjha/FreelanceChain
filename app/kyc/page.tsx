"use client";

import { ArrowLeft, BadgeCheck, Clock, FileText, ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { apiRequest } from "@/lib/api";
import { type AuthSession, getDashboardPath, getSession } from "@/lib/auth";

const DOCUMENT_TYPES = [
  "National Identity Card",
  "Passport",
  "Driver's License",
  "Residence Permit",
];

export default function KycPage() {
  const router = useRouter();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [docType, setDocType] = useState(DOCUMENT_TYPES[0]);
  const [docNumber, setDocNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    getSession().then((s) => {
      if (!s) {
        router.replace("/login");
        return;
      }
      if (s.role === "admin") {
        router.replace("/admin/dashboard");
        return;
      }
      if (s.kycStatus === "VERIFIED") {
        router.replace(getDashboardPath(s.role));
        return;
      }
      setSession(s);
      setLoaded(true);
    });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!docNumber.trim()) {
      setError("Document number is required.");
      return;
    }

    setSubmitting(true);
    const result = await apiRequest("/api/kyc", {
      method: "POST",
      body: JSON.stringify({ documentType: docType, documentNumber: docNumber.trim() }),
    });
    setSubmitting(false);

    if (result.success) {
      setSubmitted(true);
      setSession((prev) =>
        prev ? { ...prev, kycSubmittedAt: new Date().toISOString() } : prev,
      );
    } else {
      setError((result as { error: string }).error ?? "Submission failed.");
    }
  }

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0F172A]">
        <p className="text-slate-400">Loading…</p>
      </div>
    );
  }

  const alreadySubmitted = submitted || !!session?.kycSubmittedAt;
  const dashboardPath = session ? getDashboardPath(session.role) : "/";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0F172A] p-4">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(59,130,246,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.05)_1px,transparent_1px)] bg-[size:48px_48px] opacity-40" />
      <div className="relative z-10 w-full max-w-lg">
        <div className="mb-4">
          <Link
            href={dashboardPath}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
        <div className="mb-6 text-center">
          <ShieldCheck className="mx-auto mb-3 h-12 w-12 text-[#3B82F6]" />
          <h1 className="text-3xl font-bold text-white">Identity Verification</h1>
          <p className="mt-2 text-slate-400">
            KYC verification is required before posting gigs or hiring on FreelanceChain.
          </p>
        </div>

        {session?.kycStatus === "REJECTED" && !submitted ? (
          <Card className="mb-6 border-red-500/30 bg-red-500/10">
            <CardContent className="flex items-start gap-3 pt-5">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
              <div>
                <p className="font-semibold text-red-300">Verification Rejected</p>
                <p className="mt-1 text-sm text-red-400">
                  Your previous KYC application was rejected. Please resubmit with a
                  valid government-issued document.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {alreadySubmitted ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
              <Clock className="h-12 w-12 text-amber-400" />
              <div>
                <p className="text-xl font-bold text-white">Application Under Review</p>
                <p className="mt-2 text-slate-400">
                  Your KYC application has been submitted and is being reviewed by our
                  team. You will be notified once the verification is complete. This
                  usually takes 1–2 business days.
                </p>
              </div>
              <BadgeCheck className="h-6 w-6 text-[#22C55E]" />
              <p className="text-sm text-slate-500">
                You can browse the marketplace and your dashboard while waiting.
              </p>
              <Link href={dashboardPath}>
                <Button variant="secondary">Go to Dashboard</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#3B82F6]" />
                Submit KYC Application
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full name</Label>
                  <Input
                    id="fullName"
                    value={session?.fullName ?? ""}
                    readOnly
                    className="opacity-70"
                  />
                  <p className="text-xs text-slate-500">As it appears on your document.</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="docType">Document type</Label>
                  <Select
                    id="docType"
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                  >
                    {DOCUMENT_TYPES.map((type) => (
                      <option key={type}>{type}</option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="docNumber">Document number</Label>
                  <Input
                    id="docNumber"
                    placeholder="e.g. AB1234567"
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                  />
                </div>

                {error ? (
                  <p className="rounded-md border border-red-400/25 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                    {error}
                  </p>
                ) : null}

                <div className="rounded-lg border border-[#3B82F6]/20 bg-[#3B82F6]/10 p-4">
                  <p className="text-sm text-slate-300">
                    By submitting, you confirm that the information provided is accurate
                    and belongs to you. Fraudulent submissions will result in a permanent
                    account ban.
                  </p>
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Submitting…" : "Submit for Verification"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
