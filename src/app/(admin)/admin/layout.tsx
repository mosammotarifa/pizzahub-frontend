"use client";

import React from "react";
import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  MessageSquare,
  Pizza,
  Store,
  Tags,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AuthGuard } from "@/components/shared/auth-guard";

const adminNav = [
  {
    href: "/admin/dashboard",
    label: "Overview",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    href: "/admin/restaurants",
    label: "Restaurants",
    icon: <Store className="h-4 w-4" />,
  },
  {
    href: "/admin/categories",
    label: "Global Categories",
    icon: <Tags className="h-4 w-4" />,
  },
  {
    href: "/admin/foods",
    label: "All Foods",
    icon: <Pizza className="h-4 w-4" />,
  },
  {
    href: "/admin/orders",
    label: "Orders",
    icon: <ClipboardList className="h-4 w-4" />,
  },
  {
    href: "/admin/payments",
    label: "Payments & Refunds",
    icon: <CreditCard className="h-4 w-4" />,
  },
  {
    href: "/admin/reviews",
    label: "Reviews",
    icon: <MessageSquare className="h-4 w-4" />,
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <DashboardShell
        title="Admin Console"
        subtitle="Platform moderation"
        items={adminNav}
      >
        {children}
      </DashboardShell>
    </AuthGuard>
  );
}
