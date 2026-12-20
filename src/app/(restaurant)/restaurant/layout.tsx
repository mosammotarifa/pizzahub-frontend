"use client";

import React from "react";
import {
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  Pizza,
  Store,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AuthGuard } from "@/components/shared/auth-guard";

const restaurantNav = [
  {
    href: "/restaurant/dashboard",
    label: "Overview",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    href: "/restaurant/profile",
    label: "Restaurant Profile",
    icon: <Store className="h-4 w-4" />,
  },
  {
    href: "/restaurant/menu-categories",
    label: "Menu Categories",
    icon: <FolderKanban className="h-4 w-4" />,
  },
  {
    href: "/restaurant/foods",
    label: "Foods & Menu",
    icon: <Pizza className="h-4 w-4" />,
  },
  {
    href: "/restaurant/orders",
    label: "Orders",
    icon: <ClipboardList className="h-4 w-4" />,
  },
];

export default function RestaurantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={["restaurant"]}>
      <DashboardShell
        title="Restaurant Portal"
        subtitle="Manage kitchen & orders"
        items={restaurantNav}
      >
        {children}
      </DashboardShell>
    </AuthGuard>
  );
}
