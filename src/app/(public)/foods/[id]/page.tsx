"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Minus, Plus, ShoppingCart, UtensilsCrossed } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { formatCurrency } from "@/lib/utils";
import { foodService } from "@/services/food.service";
import type { Food } from "@/types/food.types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageLoader } from "@/components/ui/spinner";

export default function FoodDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { addItem } = useCart();
  const [food, setFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    foodService
      .getById(id)
      .then((data) => {
        if (active) setFood(data);
      })
      .catch((err) => {
        if (active)
          setError(err instanceof Error ? err.message : "Food item not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <PageLoader message="Loading dish details..." />;

  if (error || !food) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <EmptyState
          title="Food item unavailable"
          description={error || "We could not find this menu item."}
          action={
            <Link href="/foods">
              <Button>Back to Foods</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const effectivePrice =
    typeof food.discountPrice === "number" &&
    food.discountPrice > 0 &&
    food.discountPrice < food.price
      ? food.discountPrice
      : food.price;

  const hasDiscount = effectivePrice < food.price;

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      await addItem(food.id, quantity);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href={
          food.restaurant?.id
            ? `/restaurants/${food.restaurant.id}`
            : "/foods"
        }
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        {food.restaurant?.name
          ? `Back to ${food.restaurant.name}`
          : "Back to Foods"}
      </Link>

      <div className="grid gap-8 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs md:grid-cols-2 md:p-8">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-stone-100">
          {food.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={food.image}
              alt={food.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 text-orange-400">
              <UtensilsCrossed className="h-16 w-16" />
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={food.isAvailable ? "success" : "danger"}>
              {food.isAvailable ? "Available" : "Currently Unavailable"}
            </Badge>
            {food.menuCategory?.name && (
              <Badge variant="neutral">{food.menuCategory.name}</Badge>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-bold text-stone-900">
            {food.name}
          </h1>

          {food.restaurant?.name && (
            <Link
              href={`/restaurants/${food.restaurant.id}`}
              className="mt-1 text-sm font-semibold text-red-600 hover:underline"
            >
              {food.restaurant.name}
            </Link>
          )}

          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold text-stone-900">
              {formatCurrency(effectivePrice)}
            </span>
            {hasDiscount && (
              <span className="text-lg text-stone-400 line-through">
                {formatCurrency(food.price)}
              </span>
            )}
          </div>

          {food.description && (
            <p className="mt-4 text-sm leading-relaxed text-stone-600">
              {food.description}
            </p>
          )}

          {food.preparationTime && (
            <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-stone-500">
              <Clock className="h-4 w-4 text-stone-400" />
              Prep time: {food.preparationTime}
            </p>
          )}

          <div className="mt-auto pt-8">
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center rounded-xl border border-stone-300 bg-stone-50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-stone-700 hover:text-stone-900 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-stone-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                  className="p-3 text-stone-700 hover:text-stone-900 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                size="lg"
                className="flex-1"
                disabled={!food.isAvailable}
                isLoading={adding}
                onClick={handleAddToCart}
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart · {formatCurrency(effectivePrice * quantity)}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
