"use client";

import React, { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Pizza, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency, getFriendlyErrorMessage } from "@/lib/utils";
import { categoryService } from "@/services/category.service";
import { foodService } from "@/services/food.service";
import type { MenuCategory } from "@/types/category.types";
import type { Food } from "@/types/food.types";
import { foodSchema, type FoodFormValues } from "@/validators/food.validator";
import { RestaurantApprovalGate } from "@/components/restaurant/restaurant-approval-gate";
import { ImageUpload } from "@/components/shared/image-upload";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select, Textarea } from "@/components/ui/input";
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

function RestaurantFoodsContent() {
  const toast = useToast();
  const [foods, setFoods] = useState<Food[]>([]);
  const [deletedFoods, setDeletedFoods] = useState<Food[]>([]);
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([]);
  const [showDeleted, setShowDeleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Food | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    permanent: boolean;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FoodFormValues>({
    resolver: zodResolver(foodSchema) as never,
  });

  const loadData = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      foodService.getMyFoods({ limit: 100 }),
      foodService.getMyDeletedFoods(),
      categoryService.getMyMenuCategories(),
    ])
      .then(([foodsRes, deletedRes, catRes]) => {
        if (!active) return;
        if (foodsRes.status === "fulfilled") {
          setFoods(
            Array.isArray(foodsRes.value?.data) ? foodsRes.value.data : [],
          );
          setError(null);
        } else {
          setFoods([]);
          setError(
            foodsRes.reason instanceof Error
              ? foodsRes.reason.message
              : "Could not load your food items",
          );
        }

        if (deletedRes.status === "fulfilled") {
          setDeletedFoods(
            Array.isArray(deletedRes.value) ? deletedRes.value : [],
          );
        }
        if (catRes.status === "fulfilled") {
          setMenuCategories(Array.isArray(catRes.value) ? catRes.value : []);
        }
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
    reset({
      name: "",
      description: "",
      price: 12.99,
      discountPrice: undefined,
      menuCategoryId: menuCategories[0]?.id || "",
      image: "",
      preparationTime: "15-20 min",
      isAvailable: true,
    });
    setModalOpen(true);
  };

  const openEdit = (food: Food) => {
    setEditing(food);
    reset({
      name: food.name,
      description: food.description || "",
      price: food.price,
      discountPrice: food.discountPrice ?? undefined,
      menuCategoryId: food.menuCategoryId || "",
      image: food.image || "",
      preparationTime: food.preparationTime || "",
      isAvailable: food.isAvailable,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: FoodFormValues) => {
    const payload = {
      ...values,
      description: values.description || undefined,
      menuCategoryId: values.menuCategoryId || undefined,
      image: values.image || undefined,
      preparationTime: values.preparationTime || undefined,
      discountPrice:
        values.discountPrice && values.discountPrice > 0
          ? values.discountPrice
          : undefined,
    };

    try {
      if (editing) {
        await foodService.update(editing.id, payload);
        toast.success("Dish updated", "Your menu item changes have been saved.");
      } else {
        await foodService.create(payload);
        toast.success("Dish added to menu", "Customers can now see this item.");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(
        "Couldn't save dish",
        getFriendlyErrorMessage(err, "Please check the dish details and try again."),
      );
    }
  };

  const handleToggleAvailability = async (food: Food) => {
    try {
      await foodService.updateAvailability(food.id, !food.isAvailable);
      toast.success(
        !food.isAvailable ? "Dish is now available" : "Dish marked sold out",
        !food.isAvailable
          ? "Customers can order this dish again."
          : "Customers cannot add this dish while unavailable.",
      );
      loadData();
    } catch (err) {
      toast.error(
        "Couldn't update availability",
        getFriendlyErrorMessage(err, "Please try again."),
      );
    }
  };

  const handleRestore = async (id: string) => {
    try {
      await foodService.restore(id);
      toast.success("Dish restored", "The item is back on your active menu.");
      loadData();
    } catch (err) {
      toast.error(
        "Couldn't restore dish",
        getFriendlyErrorMessage(err, "Please try restoring this dish again."),
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.permanent) {
        await foodService.permanentlyDelete(deleteTarget.id);
        toast.info("Dish deleted permanently", "That item has been removed from your menu.");
      } else {
        await foodService.softDelete(deleteTarget.id);
        toast.info("Dish moved to trash", "You can restore it anytime from the Trash tab.");
      }
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(
        "Couldn't remove dish",
        getFriendlyErrorMessage(err, "Please try again."),
      );
    }
  };

  if (loading) return <PageLoader message="Loading your menu items..." />;

  const displayed = showDeleted ? deletedFoods : foods;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            Foods & Menu
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Create dishes, upload food photography, update pricing, and manage
            availability.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => setShowDeleted((s) => !s)}
          >
            {showDeleted
              ? `Active Items (${foods.length})`
              : `Trash (${deletedFoods.length})`}
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Food Item
          </Button>
        </div>
      </div>

      {error ? (
        <EmptyState
          icon={<Pizza className="h-6 w-6" />}
          title="Could not load food items"
          description={error}
          action={<Button onClick={loadData}>Retry</Button>}
        />
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={<Pizza className="h-6 w-6" />}
          title={showDeleted ? "Trash is empty" : "No food items yet"}
          description={
            showDeleted
              ? "Soft-deleted menu items will appear here so you can restore them."
              : "Add your first pizza, side, or drink to build your menu."
          }
          action={
            !showDeleted && <Button onClick={openCreate}>Add Food Item</Button>
          }
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Dish</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Availability</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayed.map((food) => (
              <TableRow key={food.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                      {food.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={food.image}
                          alt={food.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-stone-400">
                          <Pizza className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-stone-900">
                        {food.name}
                      </p>
                      {food.preparationTime && (
                        <p className="text-xs text-stone-500">
                          {food.preparationTime}
                        </p>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>{food.menuCategory?.name || "—"}</TableCell>
                <TableCell className="font-semibold">
                  {formatCurrency(food.price)}
                </TableCell>
                <TableCell>
                  {showDeleted ? (
                    <StatusBadge status="DELETED" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(food)}
                      className="cursor-pointer"
                      title="Click to toggle availability"
                    >
                      <StatusBadge
                        status={food.isAvailable ? "AVAILABLE" : "UNAVAILABLE"}
                      />
                    </button>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {showDeleted ? (
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRestore(food.id)}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Restore
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() =>
                          setDeleteTarget({ id: food.id, permanent: true })
                        }
                      >
                        Delete Forever
                      </Button>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(food)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() =>
                          setDeleteTarget({ id: food.id, permanent: false })
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Food Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Food Item" : "Add Food Item"}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <ImageUpload
            context="foods"
            label="Food Photo"
            value={watch("image") || ""}
            onChange={(url) => setValue("image", url)}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Dish name"
              placeholder="Margherita Wood-Fired"
              error={errors.name?.message}
              {...register("name")}
            />
            <Select
              label="Menu category"
              error={errors.menuCategoryId?.message}
              {...register("menuCategoryId")}
            >
              <option value="">Uncategorized</option>
              {menuCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <Textarea
            label="Description"
            placeholder="San Marzano tomatoes, fresh mozzarella, sweet basil..."
            error={errors.description?.message}
            {...register("description")}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Price ($)"
              type="number"
              step="0.01"
              error={errors.price?.message}
              {...register("price")}
            />
            <Input
              label="Discount price ($)"
              type="number"
              step="0.01"
              error={errors.discountPrice?.message}
              {...register("discountPrice")}
            />
            <Input
              label="Prep time"
              placeholder="15-20 min"
              error={errors.preparationTime?.message}
              {...register("preparationTime")}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-stone-700">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-stone-300 text-red-600"
              {...register("isAvailable")}
            />
            Available for ordering
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editing ? "Save Changes" : "Create Food Item"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={
          deleteTarget?.permanent
            ? "Permanently delete item?"
            : "Move item to trash?"
        }
        description={
          deleteTarget?.permanent
            ? "This cannot be undone."
            : "You can restore this food item later from the Trash tab."
        }
        confirmLabel={deleteTarget?.permanent ? "Delete Forever" : "Move to Trash"}
      />
    </div>
  );
}

export default function RestaurantFoodsPage() {
  return (
    <RestaurantApprovalGate>
      {() => <RestaurantFoodsContent />}
    </RestaurantApprovalGate>
  );
}
