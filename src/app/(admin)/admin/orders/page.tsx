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

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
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
      .getAllForAdmin({
        status: statusFilter || undefined,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!active) return;
        setOrders(Array.isArray(res.data) ? res.data : []);
        setTotalPages(res.meta?.totalPages || 1);
      })
      .catch(() => {
        if (active) setOrders([]);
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
      await orderService.updateOrderStatusForAdmin(orderId, nextStatus);
      toast.success(
        "Order status updated",
        `This order is now marked as ${titleCaseEnum(nextStatus)}.`,
      );
      await loadOrders();
    } catch (err) {
      toast.error(
        "Couldn't update order status",
        getFriendlyErrorMessage(err, "Please check the order status and try again."),
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            Platform Orders
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Monitor all customer orders and intervene on status updates when
            needed.
          </p>
        </div>

        <div className="w-full sm:w-52">
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {titleCaseEnum(st)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {loading ? (
        <PageLoader message="Loading platform orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No orders found"
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Restaurant</TableHead>
                <TableHead>Customer</TableHead>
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
                  <TableCell>{order.restaurant?.name || "—"}</TableCell>
                  <TableCell>{order.customer?.name || "—"}</TableCell>
                  <TableCell className="font-bold">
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
                      {ORDER_STATUSES.map((st) => (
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
            <div className="flex items-center justify-between">
              <span className="font-semibold text-stone-800">
                {selectedOrder.restaurant?.name || "Restaurant"} →{" "}
                {selectedOrder.customer?.name || "Customer"}
              </span>
              <StatusBadge status={selectedOrder.status} />
            </div>
            <div className="space-y-1.5 border-t border-stone-100 pt-3">
              {selectedOrder.items?.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>
                    {item.quantity}x {item.food?.name || "Item"}
                  </span>
                  <span className="font-medium">
                    {formatCurrency(
                      item.subtotal ??
                        Number(item.unitPrice ?? item.price) * item.quantity,
                    )}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-stone-100 pt-2 font-bold">
                <span>Total</span>
                <span>{formatCurrency(selectedOrder.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
