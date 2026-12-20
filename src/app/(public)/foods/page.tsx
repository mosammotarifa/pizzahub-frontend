"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Search, UtensilsCrossed } from "lucide-react";
import { foodService } from "@/services/food.service";
import { restaurantService } from "@/services/restaurant.service";
import type { Food } from "@/types/food.types";
import type { Restaurant } from "@/types/restaurant.types";
import { FoodCard } from "@/components/food/food-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { CardSkeleton } from "@/components/ui/spinner";

export default function FoodsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState("");
  const [foods, setFoods] = useState<Food[]>([]);
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const loadFoods = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    async function run() {
      try {
        const restRes = await restaurantService.getAll({ limit: 20 });
        const restList = Array.isArray(restRes.data) ? restRes.data : [];
        if (!active) return;
        setRestaurants(restList);

        const targets = selectedRestaurantId
          ? restList.filter((r) => r.id === selectedRestaurantId)
          : restList.slice(0, 8);

        const foodResponses = await Promise.allSettled(
          targets.map((r) => foodService.getByRestaurant(r.id, { limit: 24 })),
        );

        const merged: Food[] = [];
        foodResponses.forEach((res, idx) => {
          if (res.status === "fulfilled" && Array.isArray(res.value?.data)) {
            const rest = targets[idx];
            res.value.data.forEach((item) => {
              merged.push({
                ...item,
                restaurant: item.restaurant ?? {
                  id: rest.id,
                  name: rest.name,
                  isOpen: rest.isOpen,
                  city: rest.city,
                },
              });
            });
          }
        });

        if (active) {
          setFoods(merged);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load food items",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void run();
    return () => {
      active = false;
    };
  }, [selectedRestaurantId, reloadKey]);

  const filteredFoods = useMemo(() => {
    return foods.filter((food) => {
      const matchesSearch =
        !search.trim() ||
        food.name.toLowerCase().includes(search.toLowerCase()) ||
        (food.description || "").toLowerCase().includes(search.toLowerCase());

      const matchesAvail =
        availabilityFilter === "all" ||
        (availabilityFilter === "available" && food.isAvailable) ||
        (availabilityFilter === "unavailable" && !food.isAvailable);

      return matchesSearch && matchesAvail;
    });
  }, [foods, search, availabilityFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Explore Foods</h1>
        <p className="mt-1 text-sm text-stone-500">
          Browse dishes across approved restaurants and add favorites straight to
          your cart.
        </p>
      </div>

      <div className="mt-6 grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs sm:grid-cols-3">
        <div className="relative">
          <Input
            placeholder="Search dishes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-stone-400" />
        </div>

        <Select
          value={selectedRestaurantId}
          onChange={(e) => setSelectedRestaurantId(e.target.value)}
          aria-label="Filter by restaurant"
        >
          <option value="">All Restaurants</option>
          {restaurants.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </Select>

        <Select
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
          aria-label="Filter by availability"
        >
          <option value="all">All Availability</option>
          <option value="available">Available Only</option>
          <option value="unavailable">Unavailable</option>
        </Select>
      </div>

      <div className="mt-8">
        {loading ? (
          <CardSkeleton count={6} />
        ) : error ? (
          <EmptyState
            icon={<UtensilsCrossed className="h-6 w-6" />}
            title="Could not load food items"
            description={error}
            action={<Button onClick={loadFoods}>Retry</Button>}
          />
        ) : filteredFoods.length === 0 ? (
          <EmptyState
            icon={<UtensilsCrossed className="h-6 w-6" />}
            title="No food items found"
            description="Try a different search keyword or restaurant filter."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFoods.map((food) => (
              <FoodCard key={food.id} food={food} showRestaurant />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
