import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FreelanceChain | Decentralized AI Freelancing Marketplace",
  description:
    "Hire talent with AI matching, JWT-secured accounts, and blockchain escrow workflows.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-[#0B1120] text-white antialiased">
        {children}
      </body>
    </html>
  );
}
