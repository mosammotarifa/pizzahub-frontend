"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Ban, CheckCircle2, Eye, Store, Trash2, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  formatRestaurantAddress,
  formatShortDate,
  getFriendlyErrorMessage,
  getRestaurantCity,
  getRestaurantEmail,
  getRestaurantPhone,
  normalizeEnum,
} from "@/lib/utils";
import { restaurantService } from "@/services/restaurant.service";
import type {
  Restaurant,
  RestaurantApprovalStatus,
} from "@/types/restaurant.types";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { PageLoader } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminRestaurantsPage() {
  const toast = useToast();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState<Restaurant | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  const loadRestaurants = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    restaurantService
      .getAllForAdmin({
        search: search.trim() || undefined,
        approvalStatus: statusFilter || undefined,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!active) return;
        setRestaurants(Array.isArray(res.data) ? res.data : []);
        setTotalPages(res.meta?.totalPages || 1);
      })
      .catch(() => {
        if (active) setRestaurants([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, statusFilter, page, reloadKey]);

  const handleApproval = async (
    id: string,
    approvalStatus: RestaurantApprovalStatus,
  ) => {
    setActingId(id);
    try {
      const updated = await restaurantService.updateApproval(
        id,
        approvalStatus,
      );
      const statusMessages: Record<string, string> = {
        APPROVED: "This restaurant can now open its menu and accept orders.",
        REJECTED: "The restaurant owner will be notified of the rejection.",
        SUSPENDED: "This restaurant has been suspended from the storefront.",
      };
      toast.success(
        `Restaurant ${approvalStatus.toLowerCase()}`,
        statusMessages[String(approvalStatus).toUpperCase()] ||
          "Approval status updated.",
      );
      if (selected?.id === id) setSelected(updated);
      await loadRestaurants();
    } catch (err) {
      toast.error(
        "Couldn't update approval status",
        getFriendlyErrorMessage(err, "Please try updating this restaurant again."),
      );
    } finally {
      setActingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await restaurantService.deleteForAdmin(deleteId);
      toast.info("Restaurant deleted", "The restaurant has been permanently removed.");
      setDeleteId(null);
      await loadRestaurants();
    } catch (err) {
      toast.error(
        "Couldn't delete restaurant",
        getFriendlyErrorMessage(err, "Please try again."),
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
          Restaurant Management
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Review applications, approve or reject storefronts, and suspend
          non-compliant restaurants.
        </p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2">
        <Input
          placeholder="Search restaurants..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <Select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Approval Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="SUSPENDED">Suspended</option>
        </Select>
      </div>

      {loading ? (
        <PageLoader message="Loading restaurants..." />
      ) : restaurants.length === 0 ? (
        <EmptyState
          icon={<Store className="h-6 w-6" />}
          title="No restaurants found"
          description="Try clearing your search or status filter."
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Restaurant</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Approval</TableHead>
                <TableHead>Open</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {restaurants.map((r) => {
                const approval = normalizeEnum(r.approvalStatus);
                return (
                  <TableRow key={r.id}>
                    <TableCell>
                      <p className="font-semibold text-stone-900">{r.name}</p>
                      <p className="text-xs text-stone-500">
                        {getRestaurantEmail(r) || r.owner?.email || "—"}
                      </p>
                    </TableCell>
                    <TableCell>{getRestaurantCity(r) || "—"}</TableCell>
                    <TableCell>
                      <StatusBadge status={r.approvalStatus} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        status={r.isOpen ? "OPEN" : "CLOSED"}
                        label={r.isOpen ? "Open" : "Closed"}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        {approval !== "APPROVED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={actingId === r.id}
                            onClick={() => handleApproval(r.id, "APPROVED")}
                            className="text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve
                          </Button>
                        )}
                        {approval === "PENDING" && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={actingId === r.id}
                            onClick={() => handleApproval(r.id, "REJECTED")}
                            className="text-rose-700 border-rose-200 hover:bg-rose-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        )}
                        {approval === "APPROVED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={actingId === r.id}
                            onClick={() => handleApproval(r.id, "SUSPENDED")}
                            className="text-amber-700 border-amber-200 hover:bg-amber-50"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Suspend
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelected(r)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => setDeleteId(r.id)}
                        >
                          <Trash2 className="h-4 w-4" />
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

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || "Restaurant Details"}
        maxWidth="lg"
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <StatusBadge status={selected.approvalStatus} />
              <StatusBadge
                status={selected.isOpen ? "OPEN" : "CLOSED"}
                label={selected.isOpen ? "Open" : "Closed"}
              />
            </div>
            {selected.description && (
              <p className="text-stone-600">{selected.description}</p>
            )}
            <div className="grid gap-2 rounded-xl bg-stone-50 p-4 sm:grid-cols-2">
              <div>
                <span className="text-xs text-stone-400">Address</span>
                <p className="font-medium text-stone-800">
                  {formatRestaurantAddress(selected) || "—"}
                </p>
              </div>
              <div>
                <span className="text-xs text-stone-400">Phone</span>
                <p className="font-medium text-stone-800">
                  {getRestaurantPhone(selected) || "—"}
                </p>
              </div>
              <div>
                <span className="text-xs text-stone-400">Owner</span>
                <p className="font-medium text-stone-800">
                  {selected.owner?.name || "—"} ({selected.owner?.email || "—"})
                </p>
              </div>
              <div>
                <span className="text-xs text-stone-400">Created</span>
                <p className="font-medium text-stone-800">
                  {formatShortDate(selected.createdAt)}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Permanently delete restaurant?"
        description="This will permanently remove the restaurant and associated data. This action cannot be undone."
        confirmLabel="Delete Permanently"
      />
    </div>
  );
}
