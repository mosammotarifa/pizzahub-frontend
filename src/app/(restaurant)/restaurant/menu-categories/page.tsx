"use client";

import React, { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { FolderKanban, Pencil, Plus, Power, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { getFriendlyErrorMessage } from "@/lib/utils";
import { categoryService } from "@/services/category.service";
import type { MenuCategory } from "@/types/category.types";
import {
  menuCategorySchema,
  type MenuCategoryFormValues,
} from "@/validators/category.validator";
import { RestaurantApprovalGate } from "@/components/restaurant/restaurant-approval-gate";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Textarea } from "@/components/ui/input";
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

function MenuCategoriesContent() {
  const toast = useToast();
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MenuCategory | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MenuCategoryFormValues>({
    resolver: zodResolver(menuCategorySchema) as never,
  });

  const loadCategories = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    categoryService
      .getMyMenuCategories()
      .then((data) => {
        if (!active) return;
        setCategories(Array.isArray(data) ? data : []);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setCategories([]);
        setError(
          err instanceof Error ? err.message : "Could not load menu categories",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const openCreate = () => {
    setEditing(null);
    reset({ name: "", description: "", sortOrder: 0, isActive: true });
    setModalOpen(true);
  };

  const openEdit = (cat: MenuCategory) => {
    setEditing(cat);
    reset({
      name: cat.name,
      description: cat.description || "",
      sortOrder: cat.sortOrder ?? 0,
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: MenuCategoryFormValues) => {
    const payload = {
      name: values.name.trim(),
      ...(values.description?.trim()
        ? { description: values.description.trim() }
        : {}),
      ...(typeof values.sortOrder === "number"
        ? { sortOrder: values.sortOrder }
        : {}),
    };
    try {
      if (editing) {
        await categoryService.updateMenuCategory(editing.id, payload);
        toast.success("Menu category updated", "Your menu section changes are live.");
      } else {
        await categoryService.createMenuCategory(payload);
        toast.success("Menu category created", "You can now assign dishes to this section.");
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(
        "Couldn't save menu category",
        getFriendlyErrorMessage(err, "Please check the category name and try again."),
      );
    }
  };

  const handleToggleStatus = async (cat: MenuCategory) => {
    const nextIsActive = !cat.isActive;
    try {
      const updated = await categoryService.updateMenuCategoryStatus(
        cat.id,
        nextIsActive,
      );
      setCategories((prev) =>
        prev.map((item) =>
          item.id === cat.id
            ? {
                ...item,
                ...(updated && typeof updated === "object" ? updated : {}),
                isActive:
                  updated && typeof updated.isActive === "boolean"
                    ? updated.isActive
                    : nextIsActive,
              }
            : item,
        ),
      );
      toast.success(
        nextIsActive ? "Menu category activated" : "Menu category deactivated",
        nextIsActive
          ? "Customers can now see this section on your menu."
          : "This section is hidden from your menu until reactivated.",
      );
    } catch (err) {
      toast.error(
        "Couldn't update category status",
        getFriendlyErrorMessage(err, "Please try again."),
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await categoryService.permanentlyDeleteMenuCategory(deleteId);
      toast.info("Menu category deleted", "That menu section has been removed.");
      setDeleteId(null);
      loadCategories();
    } catch (err) {
      toast.error(
        "Couldn't delete menu category",
        getFriendlyErrorMessage(err, "Make sure no dishes depend on this section and try again."),
      );
    }
  };

  if (loading) return <PageLoader message="Loading menu categories..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            Menu Categories
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Organize your restaurant menu into sections (e.g., Signature Pizzas,
            Sides, Drinks).
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Menu Category
        </Button>
      </div>

      {error ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="Could not load menu categories"
          description={error}
          action={<Button onClick={loadCategories}>Retry</Button>}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="No menu categories yet"
          description="Create your first menu section before adding food items."
          action={<Button onClick={openCreate}>Create Category</Button>}
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((cat, idx) => (
              <TableRow key={cat.id || `${cat.name}-${idx}`}>
                <TableCell className="font-semibold text-stone-900">
                  {cat.name}
                </TableCell>
                <TableCell className="max-w-xs truncate text-stone-500">
                  {cat.description || "—"}
                </TableCell>
                <TableCell>
                  <StatusBadge
                    status={cat.isActive ? "ACTIVE" : "INACTIVE"}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleStatus(cat)}
                      className={
                        cat.isActive
                          ? "border-amber-200 text-amber-800 hover:bg-amber-50"
                          : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      }
                    >
                      <Power className="h-3.5 w-3.5" />
                      {cat.isActive ? "Deactivate" : "Activate"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(cat)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-rose-600 hover:bg-rose-50"
                      onClick={() => setDeleteId(cat.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Menu Category" : "Create Menu Category"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Category name"
            placeholder="Artisan Pizzas"
            error={errors.name?.message}
            {...register("name")}
          />
          <Textarea
            label="Description (optional)"
            placeholder="Hand-stretched sourdough pizzas..."
            error={errors.description?.message}
            {...register("description")}
          />
          <Input
            label="Display order"
            type="number"
            error={errors.sortOrder?.message}
            {...register("sortOrder")}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editing ? "Save Changes" : "Create Category"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete menu category?"
        description="This permanently removes the menu category."
        confirmLabel="Delete"
      />
    </div>
  );
}

export default function RestaurantMenuCategoriesPage() {
  return (
    <RestaurantApprovalGate>
      {() => <MenuCategoriesContent />}
    </RestaurantApprovalGate>
  );
}
