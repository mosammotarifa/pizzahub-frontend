"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Archive,
  Pizza,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn, formatCurrency, getFriendlyErrorMessage } from "@/lib/utils";
import { foodService } from "@/services/food.service";
import type { Food } from "@/types/food.types";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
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

type DeleteFilter = "all" | "active" | "deleted";

export default function AdminFoodsPage() {
  const toast = useToast();
  const [foods, setFoods] = useState<Food[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<DeleteFilter>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
    permanent: boolean;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadFoods = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    foodService
      .getAllForAdmin({
        search: search.trim() || undefined,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!active) return;
        setFoods(Array.isArray(res.data) ? res.data : []);
        setTotalPages(res.meta?.totalPages || 1);
      })
      .catch(() => {
        if (active) setFoods([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, page, reloadKey]);

  const isSoftDeleted = (food: Food) =>
    Boolean(food.isDeleted || food.deletedAt);

  const handleToggleStatus = async (food: Food) => {
    setActingId(food.id);
    try {
      await foodService.updateStatusForAdmin(food.id, !food.isAvailable);
      toast.success(
        !food.isAvailable ? "Dish is now available" : "Dish marked unavailable",
        !food.isAvailable
          ? `${food.name} can now be ordered by customers.`
          : `${food.name} is temporarily unavailable.`,
      );
      loadFoods();
    } catch (err) {
      toast.error(
        "Couldn't update availability",
        getFriendlyErrorMessage(err, "Please try again."),
      );
    } finally {
      setActingId(null);
    }
  };

  const handleRestore = async (food: Food) => {
    setActingId(food.id);
    try {
      await foodService.restoreForAdmin(food.id);
      toast.success("Dish restored", `${food.name} is active on the menu again.`);
      loadFoods();
    } catch (err) {
      toast.error(
        "Couldn't restore dish",
        getFriendlyErrorMessage(err, "Please try restoring this dish again."),
      );
    } finally {
      setActingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.permanent) {
        await foodService.permanentlyDeleteForAdmin(deleteTarget.id);
        toast.info(
          "Dish deleted permanently",
          `${deleteTarget.name} was removed permanently from the platform.`,
        );
      } else {
        await foodService.softDeleteForAdmin(deleteTarget.id);
        toast.info(
          "Dish moved to trash",
          `${deleteTarget.name} is hidden and can be restored anytime.`,
        );
      }
      setDeleteTarget(null);
      loadFoods();
    } catch (err) {
      toast.error(
        "Couldn't remove dish",
        getFriendlyErrorMessage(err, "Please try again."),
      );
    } finally {
      setDeleting(false);
    }
  };

  const visibleFoods = foods.filter((food) => {
    const deleted = isSoftDeleted(food);
    if (statusFilter === "active") return !deleted;
    if (statusFilter === "deleted") return deleted;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            All Food Items
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Moderate menu items across all restaurants, soft-delete or restore
            items, and permanently remove items when required.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1">
            {(
              [
                { key: "all", label: `All (${foods.length})` },
                {
                  key: "active",
                  label: `Active (${foods.filter((f) => !isSoftDeleted(f)).length})`,
                },
                {
                  key: "deleted",
                  label: `Trash (${foods.filter((f) => isSoftDeleted(f)).length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  statusFilter === tab.key
                    ? "bg-red-600 text-white"
                    : "text-stone-600 hover:bg-stone-100",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-60">
            <Input
              placeholder="Search foods..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <PageLoader message="Loading platform foods..." />
      ) : visibleFoods.length === 0 ? (
        <EmptyState
          icon={<Pizza className="h-6 w-6" />}
          title="No food items found"
          description={
            statusFilter === "deleted"
              ? "There are no soft-deleted food items in trash."
              : "Try adjusting your search or filter."
          }
          action={
            statusFilter !== "all" && (
              <Button variant="outline" onClick={() => setStatusFilter("all")}>
                Show All Foods
              </Button>
            )
          }
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Food</TableHead>
                <TableHead>Restaurant</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Moderation Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleFoods.map((food) => {
                const deleted = isSoftDeleted(food);
                const isBusy = actingId === food.id;

                return (
                  <TableRow
                    key={food.id}
                    className={deleted ? "bg-stone-50/90" : undefined}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                          {food.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={food.image}
                              alt={food.name}
                              className={cn(
                                "h-full w-full object-cover",
                                deleted && "grayscale opacity-60",
                              )}
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-stone-400">
                              <Pizza className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                        <span
                          className={cn(
                            "font-semibold",
                            deleted
                              ? "text-stone-400 line-through"
                              : "text-stone-900",
                          )}
                        >
                          {food.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className={deleted ? "text-stone-400" : undefined}>
                      {food.restaurant?.name || "—"}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "font-semibold",
                        deleted && "text-stone-400",
                      )}
                    >
                      {formatCurrency(food.price)}
                    </TableCell>
                    <TableCell>
                      {deleted ? (
                        <StatusBadge status="DELETED" label="Soft Deleted" />
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(food)}
                          className="cursor-pointer"
                          title="Click to toggle availability"
                        >
                          <StatusBadge
                            status={
                              food.isAvailable ? "AVAILABLE" : "UNAVAILABLE"
                            }
                          />
                        </button>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        {deleted ? (
                          <Button
                            variant="outline"
                            size="sm"
                            isLoading={isBusy}
                            onClick={() => handleRestore(food)}
                            className="border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Restore
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() =>
                              setDeleteTarget({
                                id: food.id,
                                name: food.name,
                                permanent: false,
                              })
                            }
                            className="border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100"
                          >
                            <Archive className="h-3.5 w-3.5" />
                            Soft Delete
                          </Button>
                        )}
                        <Button
                          variant={deleted ? "danger" : "outline"}
                          size="sm"
                          disabled={isBusy}
                          onClick={() =>
                            setDeleteTarget({
                              id: food.id,
                              name: food.name,
                              permanent: true,
                            })
                          }
                          className={
                            deleted
                              ? undefined
                              : "border-rose-200 text-rose-700 hover:bg-rose-50"
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete Forever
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

      {/* Distinct Soft Delete vs Permanent Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title={
          deleteTarget?.permanent
            ? "Permanently Delete Food Item"
            : "Move Food Item to Trash"
        }
        maxWidth="sm"
      >
        {deleteTarget && (
          <div className="space-y-4">
            {deleteTarget.permanent ? (
              <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <p className="font-semibold">
                    Permanent deletion cannot be undone
                  </p>
                  <p className="mt-0.5 text-xs text-rose-700">
                    <strong>{deleteTarget.name}</strong> will be erased from the
                    database permanently.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
                <Archive className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <p className="font-semibold">Reversible soft delete</p>
                  <p className="mt-0.5 text-xs text-amber-800">
                    <strong>{deleteTarget.name}</strong> will be hidden from
                    menus and moved to Trash. You can restore it anytime.
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="outline"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                variant={deleteTarget.permanent ? "danger" : "secondary"}
                onClick={handleConfirmDelete}
                isLoading={deleting}
              >
                {deleteTarget.permanent ? "Delete Forever" : "Soft Delete"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
