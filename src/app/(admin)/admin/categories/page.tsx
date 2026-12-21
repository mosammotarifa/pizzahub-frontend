"use client";

import React, { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Power, Tags, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { getFriendlyErrorMessage, toSlug } from "@/lib/utils";
import { categoryService } from "@/services/category.service";
import type { Category } from "@/types/category.types";
import {
  categorySchema,
  type CategoryFormValues,
} from "@/validators/category.validator";
import { ImageUpload } from "@/components/shared/image-upload";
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

export default function AdminCategoriesPage() {
  const toast = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
  });

  const loadCategories = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      categoryService.getAll(),
      categoryService.getAll({ isActive: false }),
    ])
      .then(([allRes, inactiveRes]) => {
        if (!active) return;
        if (allRes.status === "rejected" && inactiveRes.status === "rejected") {
          setCategories([]);
          setLoadError(
            allRes.reason instanceof Error
              ? allRes.reason.message
              : "Could not load categories",
          );
          return;
        }
        const mergedMap = new Map<string, Category>();
        const listA =
          allRes.status === "fulfilled" && Array.isArray(allRes.value)
            ? allRes.value
            : [];
        const listB =
          inactiveRes.status === "fulfilled" && Array.isArray(inactiveRes.value)
            ? inactiveRes.value
            : [];

        [...listA, ...listB].forEach((cat) => {
          if (cat?.id) mergedMap.set(cat.id, cat);
        });

        setCategories(Array.from(mergedMap.values()));
        setLoadError(null);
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
    setSlugTouched(false);
    reset({ name: "", slug: "", description: "", image: "", isActive: true });
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setSlugTouched(true);
    reset({
      name: cat.name,
      slug: cat.slug || toSlug(cat.name),
      description: cat.description || "",
      image: cat.image || "",
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: CategoryFormValues) => {
    const payload = {
      name: values.name.trim(),
      slug: values.slug.trim(),
      ...(values.description?.trim()
        ? { description: values.description.trim() }
        : {}),
      ...(values.image ? { image: values.image } : {}),
    };
    try {
      if (editing) {
        await categoryService.update(editing.id, payload);
        toast.success("Category updated", "Your category changes are saved.");
      } else {
        await categoryService.create(payload);
        toast.success("Category created", "Restaurants can now select this category.");
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(
        "Couldn't save category",
        getFriendlyErrorMessage(err, "Please check the category fields and try again."),
      );
    }
  };

  const handleToggleStatus = async (cat: Category) => {
    const nextIsActive = !cat.isActive;
    setTogglingId(cat.id);
    try {
      const updated = await categoryService.updateStatus(cat.id, nextIsActive);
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
        nextIsActive ? "Category activated" : "Category deactivated",
        nextIsActive
          ? `${cat.name} is now visible across the storefront.`
          : `${cat.name} is now hidden from public filters.`,
      );
    } catch (err) {
      toast.error(
        "Couldn't update category status",
        getFriendlyErrorMessage(err, "Please try again."),
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handlePermanentDelete = async () => {
    if (!deleteId) return;
    try {
      await categoryService.permanentlyDelete(deleteId);
      toast.info("Category deleted", "The category has been permanently removed.");
      setDeleteId(null);
      await loadCategories();
    } catch (err) {
      toast.error(
        "Couldn't delete category",
        getFriendlyErrorMessage(err, "Make sure no restaurants rely on this category and try again."),
      );
    }
  };

  if (loading) return <PageLoader message="Loading global categories..." />;

  const visibleCategories = categories.filter((cat) => {
    if (statusFilter === "active") return cat.isActive;
    if (statusFilter === "inactive") return !cat.isActive;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            Global Categories
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Manage platform-wide cuisine categories used for restaurant
            discovery.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "active" | "inactive")
            }
            aria-label="Filter categories by status"
            className="h-10 rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-800 focus:border-red-500 focus:outline-none"
          >
            <option value="all">All Statuses ({categories.length})</option>
            <option value="active">
              Active ({categories.filter((c) => c.isActive).length})
            </option>
            <option value="inactive">
              Inactive ({categories.filter((c) => !c.isActive).length})
            </option>
          </select>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            New Category
          </Button>
        </div>
      </div>

      {loadError ? (
        <EmptyState
          icon={<Tags className="h-6 w-6" />}
          title="Could not load categories"
          description={loadError}
          action={<Button onClick={loadCategories}>Retry</Button>}
        />
      ) : visibleCategories.length === 0 ? (
        <EmptyState
          icon={<Tags className="h-6 w-6" />}
          title="No categories found"
          description={
            categories.length === 0
              ? "Create global cuisine categories such as Neapolitan, Deep Dish, or Vegan."
              : "No categories match the selected status filter."
          }
          action={
            categories.length === 0 ? (
              <Button onClick={openCreate}>Create Category</Button>
            ) : (
              <Button variant="outline" onClick={() => setStatusFilter("all")}>
                Show All Categories
              </Button>
            )
          }
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleCategories.map((cat) => (
              <TableRow key={cat.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    {cat.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="h-9 w-9 rounded-lg object-cover"
                      />
                    )}
                    <div>
                      <span className="font-semibold text-stone-900">
                        {cat.name}
                      </span>
                      {cat.slug && (
                        <p className="font-mono text-xs text-stone-400">
                          /{cat.slug}
                        </p>
                      )}
                    </div>
                  </div>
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
                      isLoading={togglingId === cat.id}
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
        title={editing ? "Edit Global Category" : "Create Global Category"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <ImageUpload
            context="categories"
            label="Category Icon / Image"
            value={watch("image") || ""}
            onChange={(url) => setValue("image", url)}
          />
          <Input
            label="Category name"
            placeholder="Wood-Fired Pizza"
            error={errors.name?.message}
            {...register("name", {
              onChange: (e) => {
                if (!slugTouched) {
                  setValue("slug", toSlug(e.target.value), {
                    shouldValidate: Boolean(errors.slug),
                  });
                }
              },
            })}
          />
          <Input
            label="Slug"
            placeholder="wood-fired-pizza"
            helperText="Auto-generated from name; lowercase letters, numbers, and hyphens."
            error={errors.slug?.message}
            {...register("slug", {
              onChange: () => setSlugTouched(true),
            })}
          />
          <Textarea
            label="Description (optional)"
            placeholder="Traditional artisan wood-fired ovens..."
            error={errors.description?.message}
            {...register("description")}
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
        onConfirm={handlePermanentDelete}
        title="Permanently delete category?"
        description="This action cannot be undone."
        confirmLabel="Delete Permanently"
      />
    </div>
  );
}
