import Link from "next/link";
import { buttonClassName } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B1120] px-4 text-white">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase text-[#3B82F6]">404</p>
        <h1 className="mt-3 text-4xl font-bold">Page not found</h1>
        <p className="mt-4 leading-7 text-slate-400">
          The FreelanceChain page you requested does not exist or has moved.
        </p>
        <Link href="/" className={buttonClassName({ className: "mt-7" })}>
          Back home
        </Link>
      </div>
    </main>
  );
}

