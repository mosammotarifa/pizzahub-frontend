"use client";

import React, { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Power, RefreshCw } from "lucide-react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { ApiError } from "@/lib/api-client";
import {
  getFriendlyErrorMessage,
  getRestaurantAddressParts,
  getRestaurantEmail,
  getRestaurantPhone,
  normalizeEnum,
} from "@/lib/utils";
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
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select, Textarea } from "@/components/ui/input";
import { PageLoader } from "@/components/ui/spinner";

export default function RestaurantProfilePage() {
  const toast = useToast();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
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

  const retryLoad = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      categoryService.getAll({ isActive: true }),
      restaurantService.getMyRestaurant(),
    ])
      .then(([catRes, restRes]) => {
        if (!active) return;
        if (catRes.status === "fulfilled" && Array.isArray(catRes.value)) {
          setCategories(catRes.value);
        }
        if (restRes.status === "fulfilled" && restRes.value) {
          const r = restRes.value;
          const addr = getRestaurantAddressParts(r);
          setRestaurant(r);
          setLoadError(null);
          reset({
            name: r.name || "",
            description: r.description || "",
            phone: getRestaurantPhone(r),
            email: getRestaurantEmail(r),
            address: addr.street,
            city: addr.city,
            categoryId: r.categoryId || "",
            image: r.image || r.logo || "",
            coverImage: r.coverImage || "",
            deliveryFee: r.deliveryFee ?? 0,
            minOrderAmount: r.minOrderAmount ?? 0,
            estimatedDeliveryTime: r.estimatedDeliveryTime || "",
          });
        } else if (restRes.status === "rejected") {
          const err = restRes.reason;
          const isNotFound =
            (err instanceof ApiError && err.status === 404) ||
            (err instanceof Error &&
              /not found|no restaurant/i.test(err.message));
          setRestaurant(null);
          setLoadError(
            isNotFound
              ? null
              : err instanceof Error
                ? err.message
                : "Could not load your restaurant profile",
          );
        } else {
          setRestaurant(null);
          setLoadError(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reset, reloadKey]);

  const onSubmit = async (values: RestaurantFormValues) => {
    const payload = {
      name: values.name.trim(),
      address: values.address.trim(),
      city: values.city.trim(),
      description: values.description?.trim() || undefined,
      phone: values.phone?.trim() || undefined,
      email: values.email?.trim() || undefined,
      categoryId: values.categoryId || undefined,
      image: values.image || undefined,
      coverImage: values.coverImage || undefined,
      deliveryFee: Number.isFinite(values.deliveryFee)
        ? values.deliveryFee
        : undefined,
      minOrderAmount: Number.isFinite(values.minOrderAmount)
        ? values.minOrderAmount
        : undefined,
      estimatedDeliveryTime: values.estimatedDeliveryTime?.trim() || undefined,
    };

    try {
      if (restaurant) {
        const updated = await restaurantService.updateMyRestaurant(payload);
        setRestaurant(updated);
        toast.success("Restaurant profile saved", "Your business details have been updated.");
      } else {
        const created = await restaurantService.create(payload);
        setRestaurant(created);
        toast.success(
          "Restaurant submitted!",
          "Your application is now waiting for admin approval.",
        );
      }
    } catch (err) {
      toast.error(
        "Couldn't save restaurant profile",
        getFriendlyErrorMessage(err, "Please check your restaurant details and try again."),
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
        updated.isOpen ? "Restaurant is now open" : "Restaurant is now closed",
        updated.isOpen
          ? "Customers can now browse and order from your menu."
          : "Your storefront is temporarily closed for new orders.",
      );
    } catch (err) {
      toast.error(
        "Couldn't update open status",
        getFriendlyErrorMessage(err, "Please try again."),
      );
    } finally {
      setToggling(false);
    }
  };

  if (loading) return <PageLoader message="Loading restaurant profile..." />;

  if (loadError) {
    return (
      <div className="py-10">
        <EmptyState
          icon={<AlertTriangle className="h-6 w-6" />}
          title="Could not load restaurant profile"
          description={loadError}
          action={
            <Button onClick={retryLoad}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      </div>
    );
  }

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
              {restaurant.isOpen
                ? "Open (Click to Close)"
                : "Closed (Click to Open)"}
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
