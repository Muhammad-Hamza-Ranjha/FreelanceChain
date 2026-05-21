import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  CheckCircle2,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { buttonClassName } from "@/components/ui/button";

const features = [
  {
    title: "Blockchain Escrow",
    description: "Fund milestones up front and release payments only after approval.",
    icon: WalletCards,
  },
  {
    title: "AI Recommendations",
    description: "Match projects with verified freelancers using skills and delivery signals.",
    icon: BrainCircuit,
  },
  {
    title: "Fraud Protection",
    description: "Risk scoring, KYC review, and dispute workflows protect both sides.",
    icon: ShieldCheck,
  },
];

const steps = [
  "Post a job or browse gigs",
  "AI matches you with the best talent",
  "Fund escrow via your wallet",
  "Approve work, funds auto-release",
];

const categories = [
  "Blockchain",
  "Frontend",
  "Mobile Dev",
  "AI/ML",
  "Design",
  "Backend",
  "Smart Contracts",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0B1120] text-white">
      <section className="relative min-h-[720px] overflow-hidden">
        <div className="absolute inset-0 bg-[#0B1120]" />
        <div className="absolute inset-0 opacity-95">
          <div className="mx-auto grid h-full max-w-7xl grid-cols-2 gap-4 px-6 py-28 md:grid-cols-4">
            {[
              "Escrow funded",
              "AI shortlists",
              "KYC approved",
              "Milestone ready",
              "Wallet linked",
              "Dispute guard",
              "Top rated",
              "Funds released",
            ].map((label, index) => (
              <div
                key={label}
                className="min-h-36 rounded-lg border border-white/10 bg-white/[0.06] p-4 shadow-[0_24px_80px_rgba(2,6,23,0.35)]"
                style={{ transform: `translateY(${index % 2 === 0 ? 24 : 70}px)` }}
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="h-8 w-8 rounded-md bg-[#3B82F6]" />
                  <span className="rounded-md bg-[#22C55E]/15 px-2 py-1 text-xs font-semibold text-[#86EFAC]">
                    Live
                  </span>
                </div>
                <p className="font-semibold text-white">{label}</p>
                <div className="mt-4 space-y-2">
                  <span className="block h-2 rounded-full bg-white/20" />
                  <span className="block h-2 w-2/3 rounded-full bg-[#3B82F6]/60" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute inset-0 bg-[#0F172A]/72" />

        <nav className="sticky top-0 z-20 mx-auto flex max-w-7xl items-center justify-between border-b border-white/10 bg-[#0B1120]/88 px-6 py-5 backdrop-blur">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#3B82F6]">
              <LockKeyhole className="h-5 w-5 text-white" />
            </span>
            <span className="text-xl font-bold">FreelanceChain</span>
          </Link>
          <div className="hidden items-center gap-6 text-sm font-semibold text-slate-300 md:flex">
            <Link href="/client/marketplace" className="hover:text-white">
              Browse
            </Link>
            <a href="#how-it-works" className="hover:text-white">
              How it Works
            </a>
            <a href="#pricing" className="hover:text-white">
              Pricing
            </a>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <Link href="/login" className={buttonClassName({ variant: "ghost" })}>
              Log in
            </Link>
            <Link href="/register" className={buttonClassName({ size: "md" })}>
              Get Started
            </Link>
          </div>
        </nav>

        <div className="relative z-10 mx-auto flex min-h-[560px] max-w-7xl items-center px-6">
          <div className="max-w-3xl py-20">
            <div className="mb-6 inline-flex items-center gap-2 rounded-md border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-3 py-2 text-sm font-semibold text-blue-100">
              <Sparkles className="h-4 w-4 text-[#3B82F6]" />
              Blockchain-secured escrow + AI-powered matching
            </div>
            <h1 className="max-w-4xl text-5xl font-bold leading-[1.08] text-white md:text-7xl">
              Hire Talent. Pay Securely. No Middlemen.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              Discover verified freelancers, build milestone contracts, and fund escrow
              from your wallet with transparent on-chain status.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/client/marketplace"
                className={buttonClassName({ size: "lg" })}
              >
                Find Freelancers
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/freelancer/dashboard"
                className={buttonClassName({ variant: "outline", size: "lg" })}
              >
                Start Selling
              </Link>
            </div>
            <div className="mt-10 grid max-w-2xl gap-3 text-sm font-semibold text-slate-300 sm:grid-cols-3">
              {["1,200+ Freelancers", "850+ Projects", "4.9 Star Rating"].map((stat) => (
                <div
                  key={stat}
                  className="rounded-lg border border-white/10 bg-white/[0.05] px-4 py-3"
                >
                  <CheckCircle2 className="mb-2 h-4 w-4 text-[#22C55E]" />
                  {stat}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-[#0B1120] px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="text-sm font-semibold uppercase text-[#3B82F6]">
                Marketplace features
              </p>
              <h2 className="mt-3 text-3xl font-bold text-white md:text-4xl">
                Built for secure remote work
              </h2>
            </div>
            <BadgeCheck className="hidden h-12 w-12 text-[#22C55E] md:block" />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="rounded-lg border border-white/10 bg-white/[0.06] p-6"
                >
                  <Icon className="h-9 w-9 text-[#3B82F6]" />
                  <h3 className="mt-6 text-xl font-bold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-3 leading-7 text-slate-400">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-t border-white/10 bg-[#111827] px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold uppercase text-[#3B82F6]">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-bold text-white md:text-4xl">
            From discovery to escrow release
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-4">
            {steps.map((step, index) => (
              <article
                key={step}
                className="rounded-xl border border-white/10 bg-[#1C2940] p-5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3B82F6] font-bold">
                  {index + 1}
                </span>
                <p className="mt-5 font-semibold leading-7 text-white">{step}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="border-t border-white/10 bg-[#0B1120] px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-[#3B82F6]">
                Popular categories
              </p>
              <h2 className="mt-3 text-3xl font-bold text-white md:text-4xl">
                Find specialized freelance talent
              </h2>
            </div>
            <Link href="/client/marketplace" className={buttonClassName({ variant: "secondary" })}>
              Browse Marketplace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {categories.map((category) => (
              <Link
                key={category}
                href="/client/marketplace"
                className="rounded-lg border border-white/10 bg-white/[0.06] px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-[#3B82F6]/60 hover:text-white"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#070B14] px-6 py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#3B82F6]">
                <LockKeyhole className="h-4 w-4 text-white" />
              </span>
              <span className="font-bold text-white">FreelanceChain</span>
            </div>
            <p className="mt-3 text-sm text-slate-500">
              Decentralized hiring with escrow, AI matching, and fraud review.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm font-semibold text-slate-400">
            {["About", "Careers", "Blog", "Support", "Privacy", "Terms"].map((link) => (
              <Link key={link} href="/" className="hover:text-white">
                {link}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </main>
  );
}
