"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  LogOut,
  Menu,
  Pizza,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface SidebarNavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

interface DashboardShellProps {
  title: string;
  subtitle?: string;
  items: SidebarNavItem[];
  children: React.ReactNode;
}

export function DashboardShell({
  title,
  subtitle,
  items,
  children,
}: DashboardShellProps) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.info("Signed out", "You have been logged out safely.");
      router.push("/login");
    } catch {
      toast.error("Couldn't sign out", "Please try logging out again.");
    }
  };

  const renderLinks = () => (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
      {items.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/restaurant/dashboard" &&
            item.href !== "/admin/dashboard" &&
            pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-red-50 text-red-700"
                : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
            )}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-stone-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-stone-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-stone-100 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white">
            <Pizza className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-stone-900">{title}</p>
            {subtitle && (
              <p className="truncate text-xs text-stone-500">{subtitle}</p>
            )}
          </div>
        </div>

        {renderLinks()}

        <div className="border-t border-stone-100 p-3 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Storefront
          </Link>
          {user && (
            <div className="rounded-xl bg-stone-50 px-3 py-2">
              <p className="truncate text-xs font-semibold text-stone-900">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-stone-500">
                {user.email}
              </p>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-start text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-stone-950/40" />
          <aside
            className="relative z-10 flex w-72 flex-col bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-16 items-center justify-between border-b border-stone-100 px-5">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-600 text-white">
                  <Pizza className="h-4 w-4" />
                </div>
                <span className="font-bold text-stone-900">{title}</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderLinks()}
            <div className="border-t border-stone-100 p-3 space-y-2">
              <Link
                href="/"
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Storefront
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="w-full justify-start text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" /> Logout
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-stone-200 bg-white px-4 sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-700"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <span className="text-sm font-bold text-stone-900">{title}</span>
          <Link href="/" className="text-xs font-medium text-red-600">
            Storefront
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
