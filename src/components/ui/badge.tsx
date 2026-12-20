import React from "react";
import { cn, normalizeEnum, titleCaseEnum } from "@/lib/utils";

export type BadgeVariant =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "brand";

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "bg-stone-100 text-stone-700 border-stone-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  info: "bg-sky-50 text-sky-700 border-sky-200",
  brand: "bg-red-50 text-red-700 border-red-200",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function getStatusBadgeVariant(status?: string | null): BadgeVariant {
  const normalized = normalizeEnum(status);
  switch (normalized) {
    case "APPROVED":
    case "OPEN":
    case "ACTIVE":
    case "AVAILABLE":
    case "DELIVERED":
    case "PAID":
    case "COMPLETED":
      return "success";
    case "PENDING":
    case "PREPARING":
    case "READY":
      return "warning";
    case "CONFIRMED":
    case "OUT_FOR_DELIVERY":
    case "ON_THE_WAY":
    case "REFUNDED":
      return "info";
    case "REJECTED":
    case "SUSPENDED":
    case "CLOSED":
    case "CANCELLED":
    case "FAILED":
    case "UNAVAILABLE":
    case "INACTIVE":
      return "danger";
    default:
      return "neutral";
  }
}

export function StatusBadge({
  status,
  label,
  className,
}: {
  status?: string | null;
  label?: string;
  className?: string;
}) {
  return (
    <Badge variant={getStatusBadgeVariant(status)} className={className}>
      {label ?? titleCaseEnum(status)}
    </Badge>
  );
}
