import React from "react";
import Link from "next/link";
import { Pizza } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-orange-50/60 via-background to-red-50/50">
      <header className="px-4 py-5 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-stone-900"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
            <Pizza className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">
            Pizza<span className="text-red-600">Hub</span>
          </span>
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
