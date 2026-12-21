"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CreditCard, Eye, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  formatCurrency,
  formatDate,
  getFriendlyErrorMessage,
  normalizeEnum,
  titleCaseEnum,
} from "@/lib/utils";
import { paymentService } from "@/services/payment.service";
import type { Payment } from "@/types/payment.types";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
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

export default function AdminPaymentsPage() {
  const toast = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState<Payment | null>(null);
  const [refundTarget, setRefundTarget] = useState<Payment | null>(null);
  const [refundReason, setRefundReason] = useState("");
  const [refunding, setRefunding] = useState(false);

  const loadPayments = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    paymentService
      .getAllForAdmin({
        status: statusFilter || undefined,
        method: methodFilter || undefined,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!active) return;
        setPayments(Array.isArray(res.data) ? res.data : []);
        setTotalPages(res.meta?.totalPages || 1);
      })
      .catch(() => {
        if (active) setPayments([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, methodFilter, page, reloadKey]);

  const handleRefund = async () => {
    if (!refundTarget) return;
    setRefunding(true);
    try {
      await paymentService.refundForAdmin(
        refundTarget.orderId,
        refundReason.trim() || undefined,
      );
      toast.success("Refund issued", "The Stripe refund has been processed.");
      setRefundTarget(null);
      setRefundReason("");
      await loadPayments();
    } catch (err) {
      toast.error(
        "Couldn't issue refund",
        getFriendlyErrorMessage(err, "Please check payment eligibility and try again."),
      );
    } finally {
      setRefunding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
          Payments & Refunds
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Inspect transaction records and issue Stripe refunds for eligible
          orders.
        </p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2">
        <Select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Payment Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PAID">Paid</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </Select>

        <Select
          value={methodFilter}
          onChange={(e) => {
            setMethodFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Methods</option>
          <option value="STRIPE">Stripe</option>
          <option value="COD">Cash on Delivery</option>
        </Select>
      </div>

      {loading ? (
        <PageLoader message="Loading payment records..." />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title="No payment records found"
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((pay) => {
                const method = normalizeEnum(pay.paymentMethod || pay.method);
                const status = normalizeEnum(pay.status);
                const canRefund = method === "STRIPE" && status === "PAID";
                return (
                  <TableRow key={pay.id}>
                    <TableCell className="font-semibold text-stone-900">
                      #{pay.order?.orderNumber || pay.orderId.slice(0, 8)}
                    </TableCell>
                    <TableCell>{titleCaseEnum(method || "—")}</TableCell>
                    <TableCell className="font-bold">
                      {formatCurrency(pay.amount)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={pay.status} />
                    </TableCell>
                    <TableCell className="text-xs text-stone-500">
                      {formatDate(pay.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {canRefund && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setRefundTarget(pay)}
                            className="text-amber-700 border-amber-200 hover:bg-amber-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Refund
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelected(pay)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Payment Details Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Payment Details"
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-stone-500">Payment ID</span>
              <span className="font-mono text-xs">{selected.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Order ID</span>
              <span className="font-mono text-xs">{selected.orderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Amount</span>
              <span className="font-bold">{formatCurrency(selected.amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Status</span>
              <StatusBadge status={selected.status} />
            </div>
            {selected.stripeSessionId && (
              <div className="flex justify-between gap-4">
                <span className="text-stone-500">Stripe Session</span>
                <span className="truncate font-mono text-xs">
                  {selected.stripeSessionId}
                </span>
              </div>
            )}
            {selected.stripePaymentIntentId && (
              <div className="flex justify-between gap-4">
                <span className="text-stone-500">Payment Intent</span>
                <span className="truncate font-mono text-xs">
                  {selected.stripePaymentIntentId}
                </span>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Refund Modal */}
      <Modal
        open={Boolean(refundTarget)}
        onClose={() => setRefundTarget(null)}
        title="Issue Stripe Refund"
        description={`Refund ${formatCurrency(refundTarget?.amount)} for Order #${refundTarget?.order?.orderNumber || refundTarget?.orderId.slice(0, 8) || ""}?`}
      >
        <div className="space-y-4">
          <Input
            label="Reason (optional)"
            placeholder="Customer requested cancellation..."
            value={refundReason}
            onChange={(e) => setRefundReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setRefundTarget(null)}
              disabled={refunding}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleRefund}
              isLoading={refunding}
            >
              Confirm Refund
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
