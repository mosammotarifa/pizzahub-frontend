"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, UtensilsCrossed } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { formatCurrency } from "@/lib/utils";
import type { Food } from "@/types/food.types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface FoodCardProps {
  food: Food;
  showRestaurant?: boolean;
}

export function FoodCard({ food, showRestaurant = false }: FoodCardProps) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);

  const effectivePrice =
    typeof food.discountPrice === "number" &&
    food.discountPrice > 0 &&
    food.discountPrice < food.price
      ? food.discountPrice
      : food.price;

  const hasDiscount = effectivePrice < food.price;

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!food.isAvailable) return;
    setAdding(true);
    try {
      await addItem(food.id, 1);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition-all hover:border-red-200 hover:shadow-md">
      <Link href={`/foods/${food.id}`} className="relative h-40 w-full overflow-hidden bg-stone-100">
        {food.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={food.image}
            alt={food.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 text-orange-400">
            <UtensilsCrossed className="h-10 w-10" />
          </div>
        )}
        <div className="absolute left-2.5 top-2.5 flex gap-1.5">
          {!food.isAvailable && (
            <Badge variant="danger">Unavailable</Badge>
          )}
          {food.menuCategory?.name && (
            <Badge variant="neutral" className="bg-white/95">
              {food.menuCategory.name}
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link href={`/foods/${food.id}`}>
          <h3 className="line-clamp-1 text-base font-bold text-stone-900 group-hover:text-red-600">
            {food.name}
          </h3>
        </Link>

        {showRestaurant && food.restaurant?.name && (
          <Link
            href={`/restaurants/${food.restaurant.id}`}
            className="mt-0.5 text-xs font-medium text-red-600 hover:underline"
          >
            {food.restaurant.name}
          </Link>
        )}

        {food.description && (
          <p className="mt-1.5 line-clamp-2 text-xs text-stone-500">
            {food.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold text-stone-900">
              {formatCurrency(effectivePrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-stone-400 line-through">
                {formatCurrency(food.price)}
              </span>
            )}
          </div>

          <Button
            size="sm"
            disabled={!food.isAvailable}
            isLoading={adding}
            onClick={handleAdd}
          >
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
