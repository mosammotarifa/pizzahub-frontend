"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getFriendlyErrorMessage } from "@/lib/utils";
import { favoriteService } from "@/services/favorite.service";
import type { Favorite } from "@/types/favorite.types";
import { RestaurantCard } from "@/components/restaurant/restaurant-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/spinner";

export default function FavoritesPage() {
  const toast = useToast();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    favoriteService
      .getMyFavorites()
      .then((data) => {
        if (active) setFavorites(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setFavorites([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRemove = async (restaurantId: string) => {
    try {
      await favoriteService.remove(restaurantId);
      setFavorites((prev) =>
        prev.filter((f) => f.restaurantId !== restaurantId),
      );
      toast.info("Removed from favorites", "This restaurant was removed from your saved list.");
    } catch (err) {
      toast.error(
        "Couldn't remove favorite",
        getFriendlyErrorMessage(err, "Please try again."),
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">
          Favorite Restaurants
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Quickly jump back to your go-to kitchens.
        </p>
      </div>

      <div className="mt-8">
        {loading ? (
          <CardSkeleton count={3} />
        ) : favorites.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-6 w-6" />}
            title="No favorite restaurants yet"
            description="Tap the Favorite button on any restaurant page to save it here."
            action={
              <Link href="/restaurants">
                <Button>Explore Restaurants</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {favorites.map((fav) =>
              fav.restaurant ? (
                <div key={fav.id} className="relative">
                  <RestaurantCard restaurant={fav.restaurant} />
                  <button
                    type="button"
                    onClick={() => handleRemove(fav.restaurantId)}
                    title="Remove from favorites"
                    className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-rose-600 shadow-sm hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : null,
            )}
          </div>
        )}
      </div>
    </div>
  );
}
