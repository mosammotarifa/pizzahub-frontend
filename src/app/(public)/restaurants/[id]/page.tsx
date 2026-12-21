"use client";

import React, { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Heart,
  MapPin,
  Phone,
  Pizza,
  Star,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import {
  cn,
  formatCurrency,
  formatRestaurantAddress,
  formatShortDate,
  getFriendlyErrorMessage,
  getRestaurantPhone,
} from "@/lib/utils";
import { categoryService } from "@/services/category.service";
import { favoriteService } from "@/services/favorite.service";
import { foodService } from "@/services/food.service";
import { restaurantService } from "@/services/restaurant.service";
import { reviewService } from "@/services/review.service";
import type { MenuCategory } from "@/types/category.types";
import type { Food } from "@/types/food.types";
import type { Restaurant } from "@/types/restaurant.types";
import type { Review } from "@/types/review.types";
import { FoodCard } from "@/components/food/food-card";
import { StarRating } from "@/components/shared/star-rating";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageLoader } from "@/components/ui/spinner";

export default function RestaurantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { isAuthenticated, role } = useAuth();
  const toast = useToast();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isFavorite, setIsFavorite] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      restaurantService.getById(id),
      categoryService.getMenuCategoriesByRestaurant(id),
      foodService.getByRestaurant(id, { limit: 100 }),
      reviewService.getByRestaurant(id, { limit: 20 }),
    ])
      .then(([restData, catRes, foodRes, revRes]) => {
        if (!active) return;
        if (restData.status === "fulfilled") {
          setRestaurant(restData.value);
          setError(null);
        } else {
          setError(
            restData.reason instanceof Error
              ? restData.reason.message
              : "Restaurant not found",
          );
        }

        if (catRes.status === "fulfilled" && Array.isArray(catRes.value)) {
          setMenuCategories(catRes.value.filter((c) => c.isActive !== false));
        }
        if (foodRes.status === "fulfilled" && Array.isArray(foodRes.value?.data)) {
          setFoods(foodRes.value.data);
        }
        if (revRes.status === "fulfilled" && Array.isArray(revRes.value?.data)) {
          setReviews(revRes.value.data);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (isAuthenticated && role === "customer" && id) {
      favoriteService
        .check(id)
        .then((res) => setIsFavorite(Boolean(res?.isFavorite)))
        .catch(() => {});
    }
  }, [isAuthenticated, role, id]);

  const handleToggleFavorite = async () => {
    if (!isAuthenticated || role !== "customer") {
      toast.info(
        "Please sign in",
        "Log in with a customer account to save favorite restaurants.",
      );
      return;
    }
    setFavLoading(true);
    try {
      if (isFavorite) {
        await favoriteService.remove(id);
        setIsFavorite(false);
        toast.info("Removed from favorites", "This restaurant was removed from your saved list.");
      } else {
        await favoriteService.add(id);
        setIsFavorite(true);
        toast.success("Saved to favorites", "You can find this restaurant anytime under Favorites.");
      }
    } catch (err) {
      toast.error(
        "Couldn't update favorites",
        getFriendlyErrorMessage(err, "Please try updating your favorites again."),
      );
    } finally {
      setFavLoading(false);
    }
  };

  const filteredFoods = useMemo(() => {
    if (selectedCategory === "all") return foods;
    return foods.filter((f) => f.menuCategoryId === selectedCategory);
  }, [foods, selectedCategory]);

  if (loading) return <PageLoader message="Loading restaurant menu..." />;

  if (error || !restaurant) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14">
        <EmptyState
          title="Restaurant unavailable"
          description={error || "We could not find this restaurant."}
          action={
            <Link href="/restaurants">
              <Button>Back to Restaurants</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const bannerUrl = restaurant.coverImage || restaurant.image;
  const rating = restaurant.averageRating ?? restaurant.rating;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/restaurants"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Restaurants
      </Link>

      {/* Header Banner */}
      <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xs">
        <div className="relative h-56 w-full bg-stone-100 sm:h-72">
          {bannerUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bannerUrl}
              alt={restaurant.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-red-50 to-orange-100 text-red-400">
              <Pizza className="h-16 w-16" />
            </div>
          )}
          <div className="absolute right-4 top-4">
            <Button
              variant="outline"
              size="sm"
              isLoading={favLoading}
              onClick={handleToggleFavorite}
              className="bg-white/95 backdrop-blur-xs"
            >
              <Heart
                className={cn(
                  "h-4 w-4",
                  isFavorite ? "fill-red-600 text-red-600" : "text-stone-600",
                )}
              />
              {isFavorite ? "Saved" : "Favorite"}
            </Button>
          </div>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
                  {restaurant.name}
                </h1>
                <Badge variant={restaurant.isOpen ? "success" : "danger"}>
                  {restaurant.isOpen ? "Open Now" : "Closed"}
                </Badge>
                {restaurant.category?.name && (
                  <Badge variant="neutral">{restaurant.category.name}</Badge>
                )}
              </div>
              {restaurant.description && (
                <p className="mt-2 max-w-3xl text-sm text-stone-600">
                  {restaurant.description}
                </p>
              )}
            </div>

            {typeof rating === "number" && rating > 0 && (
              <div className="flex items-center gap-2 rounded-2xl bg-amber-50 px-3.5 py-2">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                <div>
                  <p className="text-sm font-bold text-amber-900">
                    {rating.toFixed(1)} / 5
                  </p>
                  <p className="text-xs text-amber-700">
                    {restaurant.totalReviews ?? reviews.length} reviews
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-stone-100 pt-4 text-sm text-stone-600">
            {formatRestaurantAddress(restaurant) && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-stone-400" />
                {formatRestaurantAddress(restaurant)}
              </span>
            )}
            {getRestaurantPhone(restaurant) && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-4 w-4 text-stone-400" />
                {getRestaurantPhone(restaurant)}
              </span>
            )}
            {restaurant.estimatedDeliveryTime && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-stone-400" />
                {restaurant.estimatedDeliveryTime}
              </span>
            )}
            {typeof restaurant.deliveryFee === "number" && (
              <span>
                Delivery:{" "}
                <strong className="text-stone-900">
                  {restaurant.deliveryFee === 0
                    ? "Free"
                    : formatCurrency(restaurant.deliveryFee)}
                </strong>
              </span>
            )}
            {typeof restaurant.minOrderAmount === "number" &&
              restaurant.minOrderAmount > 0 && (
                <span>
                  Min. order:{" "}
                  <strong className="text-stone-900">
                    {formatCurrency(restaurant.minOrderAmount)}
                  </strong>
                </span>
              )}
          </div>
        </div>
      </div>

      {/* Menu Section */}
      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-stone-900">Menu</h2>
          {menuCategories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer",
                  selectedCategory === "all"
                    ? "bg-red-600 text-white"
                    : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50",
                )}
              >
                All ({foods.length})
              </button>
              {menuCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer",
                    selectedCategory === cat.id
                      ? "bg-red-600 text-white"
                      : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50",
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6">
          {filteredFoods.length === 0 ? (
            <EmptyState
              title="No menu items yet"
              description="This restaurant hasn't published items in this category yet."
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredFoods.map((food) => (
                <FoodCard key={food.id} food={food} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="mt-14">
        <h2 className="text-2xl font-bold text-stone-900">Customer Reviews</h2>
        <div className="mt-5">
          {reviews.length === 0 ? (
            <EmptyState
              title="No reviews yet"
              description="Be the first to leave a review after ordering from this restaurant."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {reviews.map((review) => {
                const author =
                  review.customer?.name || review.user?.name || "Customer";
                return (
                  <div
                    key={review.id}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-stone-900">{author}</p>
                      <span className="text-xs text-stone-400">
                        {formatShortDate(review.createdAt)}
                      </span>
                    </div>
                    <StarRating value={review.rating} size="sm" className="mt-1.5" />
                    {review.comment && (
                      <p className="mt-2.5 text-sm text-stone-600">
                        {review.comment}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
