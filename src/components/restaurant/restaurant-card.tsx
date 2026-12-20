"use client";

import React from "react";
import Link from "next/link";
import { Clock, MapPin, Pizza, Star } from "lucide-react";
import { formatCurrency, getRestaurantCity } from "@/lib/utils";
import type { Restaurant } from "@/types/restaurant.types";
import { Badge } from "@/components/ui/badge";

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const imageUrl = restaurant.coverImage || restaurant.image || restaurant.logo;
  const rating = restaurant.averageRating ?? restaurant.rating;
  const reviewCount = restaurant.totalReviews ?? restaurant.reviewCount ?? 0;
  const city = getRestaurantCity(restaurant);

  return (
    <Link
      href={`/restaurants/${restaurant.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md"
    >
      <div className="relative h-44 w-full overflow-hidden bg-stone-100">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={restaurant.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-red-50 to-orange-100 text-red-400">
            <Pizza className="h-12 w-12" />
          </div>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <Badge variant={restaurant.isOpen ? "success" : "danger"}>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                restaurant.isOpen ? "bg-emerald-500" : "bg-rose-500"
              }`}
            />
            {restaurant.isOpen ? "Open" : "Closed"}
          </Badge>
          {restaurant.category?.name && (
            <Badge variant="neutral" className="bg-white/95 backdrop-blur-xs">
              {restaurant.category.name}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-bold text-stone-900 group-hover:text-red-600">
            {restaurant.name}
          </h3>
          {typeof rating === "number" && rating > 0 && (
            <div className="flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>{rating.toFixed(1)}</span>
              {reviewCount > 0 && (
                <span className="text-amber-700/70">({reviewCount})</span>
              )}
            </div>
          )}
        </div>

        {restaurant.description && (
          <p className="mt-1.5 line-clamp-2 text-xs text-stone-500">
            {restaurant.description}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-stone-100 pt-3 text-xs text-stone-500">
          {city && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-stone-400" />
              {city}
            </span>
          )}
          {restaurant.estimatedDeliveryTime && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-stone-400" />
              {restaurant.estimatedDeliveryTime}
            </span>
          )}
          {typeof restaurant.deliveryFee === "number" && (
            <span className="ml-auto font-medium text-stone-700">
              {restaurant.deliveryFee === 0
                ? "Free delivery"
                : `${formatCurrency(restaurant.deliveryFee)} delivery`}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
