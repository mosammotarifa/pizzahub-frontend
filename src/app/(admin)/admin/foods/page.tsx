"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Pizza, RotateCcw, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";
import { foodService } from "@/services/food.service";
import type { Food } from "@/types/food.types";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/modal";
import { PageLoader } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminFoodsPage() {
  const toast = useToast();
  const [foods, setFoods] = useState<Food[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    permanent: boolean;
  } | null>(null);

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

  const handleToggleStatus = async (food: Food) => {
    try {
      await foodService.updateStatusForAdmin(food.id, !food.isAvailable);
      toast.success(
        !food.isAvailable ? "Food marked available" : "Food marked unavailable",
      );
      await loadFoods();
    } catch (err) {
      toast.error(
        "Update failed",
        err instanceof Error ? err.message : "Could not update status",
      );
    }
  };

  const handleRestore = async (id: string) => {
    try {
      await foodService.restoreForAdmin(id);
      toast.success("Food item restored");
      await loadFoods();
    } catch (err) {
      toast.error(
        "Restore failed",
        err instanceof Error ? err.message : "Could not restore food item",
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.permanent) {
        await foodService.permanentlyDeleteForAdmin(deleteTarget.id);
        toast.info("Food permanently deleted");
      } else {
        await foodService.softDeleteForAdmin(deleteTarget.id);
        toast.info("Food soft-deleted");
      }
      setDeleteTarget(null);
      await loadFoods();
    } catch (err) {
      toast.error(
        "Delete failed",
        err instanceof Error ? err.message : "Could not delete food",
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            All Food Items
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Moderate menu items across all restaurants, manage availability, or
            restore deleted items.
          </p>
        </div>

        <div className="w-full sm:w-64">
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

      {loading ? (
        <PageLoader message="Loading platform foods..." />
      ) : foods.length === 0 ? (
        <EmptyState
          icon={<Pizza className="h-6 w-6" />}
          title="No food items found"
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
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {foods.map((food) => (
                <TableRow key={food.id}>
                  <TableCell className="font-semibold text-stone-900">
                    {food.name}
                  </TableCell>
                  <TableCell>{food.restaurant?.name || "—"}</TableCell>
                  <TableCell className="font-semibold">
                    {formatCurrency(food.price)}
                  </TableCell>
                  <TableCell>
                    {food.isDeleted ? (
                      <StatusBadge status="DELETED" />
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(food)}
                        className="cursor-pointer"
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
                    <div className="inline-flex items-center gap-1.5">
                      {food.isDeleted ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRestore(food.id)}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restore
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setDeleteTarget({ id: food.id, permanent: false })
                          }
                          title="Soft delete"
                        >
                          <Trash2 className="h-4 w-4 text-amber-600" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() =>
                          setDeleteTarget({ id: food.id, permanent: true })
                        }
                        title="Permanently delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={
          deleteTarget?.permanent
            ? "Permanently delete food item?"
            : "Soft delete food item?"
        }
        description={
          deleteTarget?.permanent
            ? "This permanently removes the food item from the database."
            : "You can restore this item later."
        }
        confirmLabel={deleteTarget?.permanent ? "Delete Forever" : "Soft Delete"}
      />
    </div>
  );
}
