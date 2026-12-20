"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Clock, RefreshCw, ShieldAlert, Store } from "lucide-react";
import { ApiError } from "@/lib/api-client";
import { normalizeEnum } from "@/lib/utils";
import { restaurantService } from "@/services/restaurant.service";
import type { Restaurant } from "@/types/restaurant.types";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageLoader } from "@/components/ui/spinner";

interface RestaurantApprovalGateProps {
  children: React.ReactNode | ((restaurant: Restaurant) => React.ReactNode);
}

export function RestaurantApprovalGate({
  children,
}: RestaurantApprovalGateProps) {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [notRegistered, setNotRegistered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    restaurantService
      .getMyRestaurant()
      .then((data) => {
        if (!active) return;
        setRestaurant(data);
        setNotRegistered(false);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setRestaurant(null);
        const isNotFound =
          (err instanceof ApiError && err.status === 404) ||
          (err instanceof Error &&
            /not found|no restaurant/i.test(err.message));
        if (isNotFound) {
          setNotRegistered(true);
          setError(null);
        } else {
          setNotRegistered(false);
          setError(
            err instanceof Error
              ? err.message
              : "Could not verify your restaurant status",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  if (loading) {
    return <PageLoader message="Checking restaurant approval..." />;
  }

  if (error) {
    return (
      <div className="py-10">
        <EmptyState
          icon={<AlertTriangle className="h-6 w-6" />}
          title="Unable to verify restaurant access"
          description={error}
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <Button onClick={retry}>
                <RefreshCw className="h-4 w-4" />
                Retry
              </Button>
              <Link href="/restaurant/profile">
                <Button variant="outline">Go to Restaurant Profile</Button>
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  if (notRegistered || !restaurant) {
    return (
      <div className="py-10">
        <EmptyState
          icon={<Store className="h-6 w-6" />}
          title="Register your restaurant first"
          description="You need to submit your restaurant profile and receive administrator approval before managing menu categories, foods, or orders."
          action={
            <Link href="/restaurant/profile">
              <Button>Register Restaurant</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const approval = normalizeEnum(restaurant.approvalStatus);

  if (approval !== "APPROVED") {
    const isRejectedOrSuspended =
      approval === "REJECTED" || approval === "SUSPENDED";

    return (
      <div className="py-10">
        <EmptyState
          icon={
            isRejectedOrSuspended ? (
              <ShieldAlert className="h-6 w-6" />
            ) : (
              <Clock className="h-6 w-6" />
            )
          }
          title={
            approval === "PENDING"
              ? "Waiting for Admin Approval"
              : approval === "REJECTED"
                ? "Restaurant Application Rejected"
                : "Restaurant Suspended"
          }
          description={
            approval === "PENDING"
              ? "Your restaurant profile is currently under administrator review. Once approved, you can manage menu categories, food items, and incoming orders."
              : approval === "REJECTED"
                ? "Your restaurant application was rejected. Please review and update your restaurant profile."
                : "Your restaurant is currently suspended by an administrator. Contact support or review your profile."
          }
          action={
            <div className="flex flex-col items-center gap-3">
              <StatusBadge status={restaurant.approvalStatus} />
              <div className="flex flex-wrap justify-center gap-2.5">
                <Link href="/restaurant/profile">
                  <Button>View Restaurant Profile</Button>
                </Link>
                <Button variant="outline" onClick={retry}>
                  <RefreshCw className="h-4 w-4" />
                  Refresh Status
                </Button>
              </div>
            </div>
          }
        />
      </div>
    );
  }

  return <>{typeof children === "function" ? children(restaurant) : children}</>;
}
