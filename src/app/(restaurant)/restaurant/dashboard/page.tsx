"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  Power,
  RefreshCw,
  Store,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ApiError } from "@/lib/api-client";
import {
  formatCurrency,
  formatDate,
  formatRestaurantAddress,
  getFriendlyErrorMessage,
  normalizeEnum,
} from "@/lib/utils";
import { orderService } from "@/services/order.service";
import { restaurantService } from "@/services/restaurant.service";
import type { Order } from "@/types/order.types";
import type { Restaurant } from "@/types/restaurant.types";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageLoader } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function RestaurantDashboardPage() {
  const toast = useToast();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [notRegistered, setNotRegistered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [toggling, setToggling] = useState(false);

  const reload = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    async function run() {
      try {
        const rest = await restaurantService.getMyRestaurant();
        if (!active) return;
        setRestaurant(rest);
        setNotRegistered(false);
        setError(null);

        if (normalizeEnum(rest.approvalStatus) === "APPROVED") {
          const ordRes = await orderService
            .getRestaurantOrders({ limit: 50 })
            .catch(() => ({ data: [] }));
          if (active) {
            setOrders(Array.isArray(ordRes.data) ? ordRes.data : []);
          }
        } else {
          setOrders([]);
        }
      } catch (err) {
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
              : "Could not load restaurant dashboard",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void run();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleToggleOpen = async () => {
    if (!restaurant) return;
    setToggling(true);
    try {
      const updated = await restaurantService.updateMyStatus(
        !restaurant.isOpen,
      );
      setRestaurant(updated);
      toast.success(
        updated.isOpen ? "Restaurant is now open" : "Restaurant is now closed",
        updated.isOpen
          ? "Customers can now place orders from your menu."
          : "New orders are paused until you reopen.",
      );
    } catch (err) {
      toast.error(
        "Couldn't change restaurant status",
        getFriendlyErrorMessage(err, "Please try again."),
      );
    } finally {
      setToggling(false);
    }
  };

  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) =>
      ["PENDING", "CONFIRMED", "PREPARING"].includes(normalizeEnum(o.status)),
    ).length;
    const delivered = orders.filter(
      (o) => normalizeEnum(o.status) === "DELIVERED",
    ).length;
    const revenue = orders
      .filter((o) => normalizeEnum(o.status) !== "CANCELLED")
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    return { total, pending, delivered, revenue };
  }, [orders]);

  if (loading) return <PageLoader message="Loading restaurant dashboard..." />;

  if (error) {
    return (
      <div className="py-10">
        <EmptyState
          icon={<AlertTriangle className="h-6 w-6" />}
          title="Could not load dashboard"
          description={error}
          action={
            <Button onClick={reload}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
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
          title="Register your restaurant to get started"
          description="Create your restaurant profile so administrators can review and approve your storefront."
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
  const isApproved = approval === "APPROVED";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
              {restaurant.name}
            </h1>
            <StatusBadge status={restaurant.approvalStatus} />
            <StatusBadge
              status={restaurant.isOpen ? "OPEN" : "CLOSED"}
              label={restaurant.isOpen ? "Open" : "Closed"}
            />
          </div>
          <p className="mt-1 text-sm text-stone-500">
            {formatRestaurantAddress(restaurant) || "Address not set"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant={restaurant.isOpen ? "outline" : "primary"}
            onClick={handleToggleOpen}
            isLoading={toggling}
            disabled={!isApproved}
          >
            <Power className="h-4 w-4" />
            {restaurant.isOpen ? "Mark as Closed" : "Mark as Open"}
          </Button>
          <Link href="/restaurant/foods">
            <Button variant="secondary">Manage Menu</Button>
          </Link>
        </div>
      </div>

      {!isApproved && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Your restaurant status is <strong>{approval}</strong>. Menu
          categories, food management, and incoming orders unlock automatically
          once an administrator approves your restaurant.
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Orders"
          value={stats.total}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatCard
          label="Active / Pending"
          value={stats.pending}
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label="Delivered"
          value={stats.delivered}
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <StatCard
          label="Total Revenue"
          value={formatCurrency(stats.revenue)}
          icon={<DollarSign className="h-5 w-5" />}
        />
      </div>

      {/* Recent Incoming Orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Incoming Orders</CardTitle>
          <Link
            href="/restaurant/orders"
            className="text-sm font-semibold text-red-600 hover:underline"
          >
            Manage all orders →
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title={
                  isApproved
                    ? "No orders received yet"
                    : "Orders unlock after approval"
                }
                description={
                  isApproved
                    ? "Once customers order from your menu, incoming orders will appear here."
                    : "An administrator needs to approve your restaurant before customers can place orders."
                }
              />
            </div>
          ) : (
            <Table className="border-0 rounded-none">
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Placed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.slice(0, 6).map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-semibold text-stone-900">
                      #{order.orderNumber || order.id.slice(0, 8)}
                    </TableCell>
                    <TableCell>{order.customer?.name || "Customer"}</TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(order.totalAmount)}
                    </TableCell>
                    <TableCell className="text-xs text-stone-500">
                      {formatDate(order.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
