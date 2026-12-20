import React from "react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { AuthGuard } from "@/components/shared/auth-guard";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <AuthGuard allowedRoles={["customer"]}>{children}</AuthGuard>
      </main>
      <Footer />
    </div>
  );
}
