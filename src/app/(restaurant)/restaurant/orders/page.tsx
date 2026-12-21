"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ClipboardList, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  formatCurrency,
  formatDate,
  getFriendlyErrorMessage,
  normalizeEnum,
  titleCaseEnum,
} from "@/lib/utils";
import { orderService } from "@/services/order.service";
import type { Order } from "@/types/order.types";
import { RestaurantApprovalGate } from "@/components/restaurant/restaurant-approval-gate";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageLoader } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const RESTAURANT_STATUS_OPTIONS = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

function RestaurantOrdersContent() {
  const toast = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadOrders = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    orderService
      .getRestaurantOrders({
        status: statusFilter || undefined,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!active) return;
        setOrders(Array.isArray(res.data) ? res.data : []);
        setTotalPages(res.meta?.totalPages || 1);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setOrders([]);
        setError(
          err instanceof Error ? err.message : "Could not load orders",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, page, reloadKey]);

  const handleStatusChange = async (orderId: string, nextStatus: string) => {
    setUpdatingId(orderId);
    try {
      const updated = await orderService.updateRestaurantOrderStatus(
        orderId,
        nextStatus,
      );
      toast.success(
        "Order status updated",
        `This order is now marked as ${titleCaseEnum(nextStatus)}.`,
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(updated);
      }
      loadOrders();
    } catch (err) {
      toast.error(
        "Couldn't update order status",
        getFriendlyErrorMessage(err, "Please check the order status and try again."),
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <PageLoader message="Loading incoming orders..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            Incoming Orders
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Review orders, update preparation progress, and manage fulfillment.
          </p>
        </div>

        <div className="w-full sm:w-52">
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by order status"
          >
            <option value="">All Statuses</option>
            {RESTAURANT_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {titleCaseEnum(st)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {error ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="Could not load incoming orders"
          description={error}
          action={<Button onClick={loadOrders}>Retry</Button>}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No orders match this filter"
          description="Incoming customer orders will appear here."
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Type & Payment</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <p className="font-semibold text-stone-900">
                      #{order.orderNumber || order.id.slice(0, 8)}
                    </p>
                    <p className="text-xs text-stone-500">
                      {formatDate(order.createdAt)}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-stone-800">
                      {order.customer?.name || "Customer"}
                    </p>
                    {order.customer?.phone && (
                      <p className="text-xs text-stone-500">
                        {order.customer.phone}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-semibold text-stone-800">
                      {titleCaseEnum(order.deliveryType)} ·{" "}
                      {titleCaseEnum(order.paymentMethod)}
                    </p>
                    {order.payment?.status && (
                      <StatusBadge
                        status={order.payment.status}
                        className="mt-1"
                      />
                    )}
                  </TableCell>
                  <TableCell className="font-bold text-stone-900">
                    {formatCurrency(order.totalAmount)}
                  </TableCell>
                  <TableCell>
                    <select
                      value={normalizeEnum(order.status)}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                      aria-label="Update order status"
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-800 focus:border-red-500 focus:outline-none"
                    >
                      {RESTAURANT_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {titleCaseEnum(st)}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Order #${selectedOrder?.orderNumber || selectedOrder?.id.slice(0, 8) || ""}`}
        maxWidth="lg"
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-stone-50 p-3">
              <div>
                <p className="font-semibold text-stone-900">
                  {selectedOrder.customer?.name || "Customer"}
                </p>
                <p className="text-xs text-stone-500">
                  {selectedOrder.customer?.email}
                </p>
              </div>
              <StatusBadge status={selectedOrder.status} />
            </div>

            {(selectedOrder.address || selectedOrder.deliveryAddress) && (
              <div>
                <p className="text-xs font-semibold uppercase text-stone-400">
                  Delivery Address
                </p>
                <p className="mt-0.5 text-stone-700">
                  {selectedOrder.deliveryAddress ||
                    `${selectedOrder.address?.street}, ${selectedOrder.address?.city}`}
                </p>
              </div>
            )}

            <div className="space-y-2 border-t border-stone-100 pt-3">
              <p className="text-xs font-semibold uppercase text-stone-400">
                Items
              </p>
              {selectedOrder.items?.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between text-stone-700"
                >
                  <span>
                    {item.quantity}x {item.food?.name || "Food item"}
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(
                      item.subtotal ??
                        Number(item.unitPrice ?? item.price) * item.quantity,
                    )}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-stone-100 pt-2 font-bold text-stone-900">
                <span>Total</span>
                <span>{formatCurrency(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            {selectedOrder.notes && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <strong>Customer Notes:</strong> {selectedOrder.notes}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function RestaurantOrdersPage() {
  return (
    <RestaurantApprovalGate>
      {() => <RestaurantOrdersContent />}
    </RestaurantApprovalGate>
  );
}
