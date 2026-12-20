"use client";

import React, { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Power } from "lucide-react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { normalizeEnum } from "@/lib/utils";
import { categoryService } from "@/services/category.service";
import { restaurantService } from "@/services/restaurant.service";
import type { Category } from "@/types/category.types";
import type { Restaurant } from "@/types/restaurant.types";
import {
  restaurantSchema,
  type RestaurantFormValues,
} from "@/validators/restaurant.validator";
import { ImageUpload } from "@/components/shared/image-upload";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { PageLoader } from "@/components/ui/spinner";

export default function RestaurantProfilePage() {
  const toast = useToast();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RestaurantFormValues>({
    resolver: zodResolver(restaurantSchema) as never,
    defaultValues: {
      name: "",
      description: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      categoryId: "",
      image: "",
      coverImage: "",
      deliveryFee: 0,
      minOrderAmount: 0,
      estimatedDeliveryTime: "30-45 min",
    },
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, restRes] = await Promise.allSettled([
        categoryService.getAll({ isActive: true }),
        restaurantService.getMyRestaurant(),
      ]);
      if (catRes.status === "fulfilled" && Array.isArray(catRes.value)) {
        setCategories(catRes.value);
      }
      if (restRes.status === "fulfilled" && restRes.value) {
        const r = restRes.value;
        setRestaurant(r);
        reset({
          name: r.name || "",
          description: r.description || "",
          phone: r.phone || "",
          email: r.email || "",
          address: r.address || "",
          city: r.city || "",
          categoryId: r.categoryId || "",
          image: r.image || "",
          coverImage: r.coverImage || "",
          deliveryFee: r.deliveryFee ?? 0,
          minOrderAmount: r.minOrderAmount ?? 0,
          estimatedDeliveryTime: r.estimatedDeliveryTime || "",
        });
      } else {
        setRestaurant(null);
      }
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const onSubmit = async (values: RestaurantFormValues) => {
    const payload = {
      ...values,
      description: values.description || undefined,
      phone: values.phone || undefined,
      email: values.email || undefined,
      categoryId: values.categoryId || undefined,
      image: values.image || undefined,
      coverImage: values.coverImage || undefined,
      estimatedDeliveryTime: values.estimatedDeliveryTime || undefined,
    };

    try {
      if (restaurant) {
        const updated = await restaurantService.updateMyRestaurant(payload);
        setRestaurant(updated);
        toast.success("Restaurant profile updated");
      } else {
        const created = await restaurantService.create(payload);
        setRestaurant(created);
        toast.success(
          "Restaurant registered!",
          "Your application is now pending admin approval.",
        );
      }
    } catch (err) {
      toast.error(
        "Save failed",
        err instanceof Error ? err.message : "Could not save restaurant",
      );
    }
  };

  const handleToggleOpen = async () => {
    if (!restaurant) return;
    setToggling(true);
    try {
      const updated = await restaurantService.updateMyStatus(
        !restaurant.isOpen,
      );
      setRestaurant(updated);
      toast.success(
        updated.isOpen ? "Restaurant opened" : "Restaurant closed",
      );
    } catch (err) {
      toast.error(
        "Failed",
        err instanceof Error ? err.message : "Could not toggle status",
      );
    } finally {
      setToggling(false);
    }
  };

  if (loading) return <PageLoader message="Loading restaurant profile..." />;

  const approval = normalizeEnum(restaurant?.approvalStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {restaurant ? "Restaurant Profile" : "Register Your Restaurant"}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {restaurant
              ? "Keep your kitchen details, hours, and branding up to date."
              : "Submit your restaurant details to start selling on PizzaHub."}
          </p>
        </div>

        {restaurant && (
          <div className="flex items-center gap-2.5">
            <StatusBadge status={restaurant.approvalStatus} />
            <Button
              variant={restaurant.isOpen ? "outline" : "primary"}
              onClick={handleToggleOpen}
              isLoading={toggling}
            >
              <Power className="h-4 w-4" />
              {restaurant.isOpen ? "Open (Click to Close)" : "Closed (Click to Open)"}
            </Button>
          </div>
        )}
      </div>

      {restaurant && approval && approval !== "APPROVED" && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Current approval status: <strong>{approval}</strong>.{" "}
          {approval === "PENDING" &&
            "Your application is awaiting administrator review."}
          {approval === "REJECTED" &&
            "Your application was rejected. Update your details or contact support."}
          {approval === "SUSPENDED" &&
            "Your restaurant is currently suspended by an administrator."}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Business Information</CardTitle>
          <CardDescription>
            This information appears on your public PizzaHub storefront.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid gap-6 sm:grid-cols-2">
              <ImageUpload
                context="restaurants"
                label="Restaurant Logo / Card Image"
                value={watch("image") || ""}
                onChange={(url) => setValue("image", url)}
              />
              <ImageUpload
                context="restaurants"
                label="Cover Banner Image"
                aspect="banner"
                value={watch("coverImage") || ""}
                onChange={(url) => setValue("coverImage", url)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Restaurant name"
                placeholder="Napoli Brick Oven"
                error={errors.name?.message}
                {...register("name")}
              />
              <Select
                label="Cuisine / Global Category"
                error={errors.categoryId?.message}
                {...register("categoryId")}
              >
                <option value="">Select category (optional)</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>

            <Textarea
              label="Description"
              placeholder="Wood-fired Neapolitan pizza, fresh pasta, and salads..."
              error={errors.description?.message}
              {...register("description")}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Contact phone"
                placeholder="+1 555 987 6543"
                error={errors.phone?.message}
                {...register("phone")}
              />
              <Input
                label="Business email"
                type="email"
                placeholder="orders@napolioven.com"
                error={errors.email?.message}
                {...register("email")}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Street address"
                placeholder="450 Broadway"
                error={errors.address?.message}
                {...register("address")}
              />
              <Input
                label="City"
                placeholder="New York"
                error={errors.city?.message}
                {...register("city")}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Delivery fee ($)"
                type="number"
                step="0.01"
                error={errors.deliveryFee?.message}
                {...register("deliveryFee")}
              />
              <Input
                label="Minimum order ($)"
                type="number"
                step="0.01"
                error={errors.minOrderAmount?.message}
                {...register("minOrderAmount")}
              />
              <Input
                label="Est. delivery time"
                placeholder="30-45 min"
                error={errors.estimatedDeliveryTime?.message}
                {...register("estimatedDeliveryTime")}
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" isLoading={isSubmitting}>
                {restaurant ? "Save Restaurant Profile" : "Submit Registration"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
