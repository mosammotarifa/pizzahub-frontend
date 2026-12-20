"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import {
  AUTH_ROUTES,
  ROLE_DEFAULT_REDIRECT,
  ROLE_LABELS,
  type UserRole,
} from "@/config/auth";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/spinner";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const { user, role, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const target = `${AUTH_ROUTES.LOGIN}?redirect=${encodeURIComponent(pathname || "/")}`;
      router.replace(target);
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  if (isLoading) {
    return <PageLoader message="Verifying your session..." />;
  }

  if (!isAuthenticated || !user) {
    return <PageLoader message="Redirecting to login..." />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-bold text-stone-900">Access Denied</h1>
        <p className="mt-2 text-sm text-stone-600">
          You are signed in as{" "}
          <span className="font-semibold">{ROLE_LABELS[role]}</span>, which does
          not have permission to view this area.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Link href={ROLE_DEFAULT_REDIRECT[role]}>
            <Button>Go to my dashboard</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
