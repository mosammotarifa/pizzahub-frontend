"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  CreditCard,
  MessageSquare,
  Store,
} from "lucide-react";
import {
  formatCurrency,
  formatDate,
  getRestaurantCity,
  normalizeEnum,
} from "@/lib/utils";
import { orderService } from "@/services/order.service";
import { paymentService } from "@/services/payment.service";
import { restaurantService } from "@/services/restaurant.service";
import { reviewService } from "@/services/review.service";
import type { Order } from "@/types/order.types";
import type { Payment } from "@/types/payment.types";
import type { Restaurant } from "@/types/restaurant.types";
import type { Review } from "@/types/review.types";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/ui/badge";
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

export default function AdminDashboardPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [restRes, ordRes, payRes, revRes] = await Promise.allSettled([
          restaurantService.getAllForAdmin({ limit: 50 }),
          orderService.getAllForAdmin({ limit: 50 }),
          paymentService.getAllForAdmin({ limit: 50 }),
          reviewService.getAllForAdmin({ limit: 50 }),
        ]);
        if (!active) return;
        if (restRes.status === "fulfilled" && Array.isArray(restRes.value?.data))
          setRestaurants(restRes.value.data);
        if (ordRes.status === "fulfilled" && Array.isArray(ordRes.value?.data))
          setOrders(ordRes.value.data);
        if (payRes.status === "fulfilled" && Array.isArray(payRes.value?.data))
          setPayments(payRes.value.data);
        if (revRes.status === "fulfilled" && Array.isArray(revRes.value?.data))
          setReviews(revRes.value.data);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const pendingRestaurants = restaurants.filter(
      (r) => normalizeEnum(r.approvalStatus) === "PENDING",
    ).length;
    const paidTotal = payments
      .filter((p) => normalizeEnum(p.status) === "PAID")
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    return {
      totalRestaurants: restaurants.length,
      pendingRestaurants,
      totalOrders: orders.length,
      paidTotal,
      totalReviews: reviews.length,
    };
  }, [restaurants, orders, payments, reviews]);

  if (loading) return <PageLoader message="Loading platform metrics..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
          Admin Overview
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Monitor restaurants, orders, payments, and customer reviews across
          PizzaHub.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Restaurants"
          value={stats.totalRestaurants}
          helper={`${stats.pendingRestaurants} pending approval`}
          icon={<Store className="h-5 w-5" />}
        />
        <StatCard
          label="Orders"
          value={stats.totalOrders}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatCard
          label="Paid Volume"
          value={formatCurrency(stats.paidTotal)}
          helper={`${payments.length} payment records`}
          icon={<CreditCard className="h-5 w-5" />}
        />
        <StatCard
          label="Reviews"
          value={stats.totalReviews}
          icon={<MessageSquare className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Restaurant Approvals */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Restaurant Queue</CardTitle>
            <Link
              href="/admin/restaurants"
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Manage all →
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {restaurants.length === 0 ? (
              <div className="p-6">
                <EmptyState title="No restaurants registered" />
              </div>
            ) : (
              <Table className="border-0 rounded-none">
                <TableHeader>
                  <TableRow>
                    <TableHead>Restaurant</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {restaurants.slice(0, 5).map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-semibold text-stone-900">
                        {r.name}
                      </TableCell>
                      <TableCell>{getRestaurantCity(r) || "—"}</TableCell>
                      <TableCell>
                        <StatusBadge status={r.approvalStatus} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              View all →
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {orders.length === 0 ? (
              <div className="p-6">
                <EmptyState title="No orders placed yet" />
              </div>
            ) : (
              <Table className="border-0 rounded-none">
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.slice(0, 5).map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-semibold text-stone-900">
                        #{o.orderNumber || o.id.slice(0, 8)}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {formatCurrency(o.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={o.status} />
                      </TableCell>
                      <TableCell className="text-xs text-stone-500">
                        {formatDate(o.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
