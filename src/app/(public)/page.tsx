"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Flame,
  RefreshCw,
  Search,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import { getFriendlyErrorMessage } from "@/lib/utils";
import { categoryService } from "@/services/category.service";
import { restaurantService } from "@/services/restaurant.service";
import type { Category } from "@/types/category.types";
import type { Restaurant } from "@/types/restaurant.types";
import { RestaurantCard } from "@/components/restaurant/restaurant-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/spinner";

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const retryLoad = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      categoryService.getAll({ isActive: true }),
      restaurantService.getAll({ limit: 6 }),
    ])
      .then(([catRes, restRes]) => {
        if (!active) return;
        if (catRes.status === "fulfilled" && Array.isArray(catRes.value)) {
          setCategories(catRes.value);
        }
        if (
          restRes.status === "fulfilled" &&
          Array.isArray(restRes.value?.data)
        ) {
          setRestaurants(restRes.value.data);
          setError(null);
        } else if (restRes.status === "rejected") {
          setRestaurants([]);
          setError(
            getFriendlyErrorMessage(
              restRes.reason,
              "Unable to load restaurants from the backend.",
            ),
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(
      q ? `/restaurants?search=${encodeURIComponent(q)}` : "/restaurants",
    );
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-stone-200/80 bg-gradient-to-br from-red-600 via-red-600 to-orange-500 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-22">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold tracking-wide backdrop-blur-xs">
              <Flame className="h-3.5 w-3.5 text-amber-300" />
              Hot & Fresh From Local Kitchens
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Craving pizza? Order from the best kitchens near you.
            </h1>
            <p className="mt-4 max-w-xl text-base text-red-50 sm:text-lg">
              Discover top-rated neighborhood pizzerias and restaurants, customize
              your meal, and pay securely with Stripe or Cash on Delivery.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-8 flex max-w-xl flex-col gap-2.5 rounded-2xl bg-white p-2 shadow-xl sm:flex-row"
            >
              <div className="relative flex flex-1 items-center">
                <Search className="ml-3 h-5 w-5 shrink-0 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search restaurants by name or city..."
                  className="h-11 w-full bg-transparent px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
                />
              </div>
              <Button type="submit" size="lg" className="shrink-0">
                Find Food
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>

          <div className="hidden lg:col-span-5 lg:grid lg:grid-cols-2 lg:gap-4">
            <div className="rounded-2xl bg-white/12 p-5 backdrop-blur-sm">
              <Truck className="h-7 w-7 text-amber-300" />
              <h3 className="mt-3 font-bold">Delivery or Pickup</h3>
              <p className="mt-1 text-xs text-red-50">
                Flexible fulfillment from saved addresses or quick counter pickup.
              </p>
            </div>
            <div className="rounded-2xl bg-white/12 p-5 backdrop-blur-sm">
              <Clock className="h-7 w-7 text-amber-300" />
              <h3 className="mt-3 font-bold">Live Order Tracking</h3>
              <p className="mt-1 text-xs text-red-50">
                Follow every status update from oven prep to your doorstep.
              </p>
            </div>
            <div className="rounded-2xl bg-white/12 p-5 backdrop-blur-sm">
              <ShieldCheck className="h-7 w-7 text-amber-300" />
              <h3 className="mt-3 font-bold">Verified Restaurants</h3>
              <p className="mt-1 text-xs text-red-50">
                Every partner kitchen is reviewed and approved by our team.
              </p>
            </div>
            <div className="rounded-2xl bg-white/12 p-5 backdrop-blur-sm">
              <Store className="h-7 w-7 text-amber-300" />
              <h3 className="mt-3 font-bold">Partner With Us</h3>
              <p className="mt-1 text-xs text-red-50">
                Manage menus, categories, and incoming orders in one portal.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-stone-900">
              Explore by Category
            </h2>
            <Link
              href="/restaurants"
              className="text-sm font-semibold text-red-600 hover:text-red-700"
            >
              View all
            </Link>
          </div>
          <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/restaurants?categoryId=${cat.id}`}
                className="flex shrink-0 items-center gap-2.5 rounded-2xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 shadow-2xs transition-colors hover:border-red-300 hover:bg-red-50/50"
              >
                {cat.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                )}
                <span>{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Restaurants */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">
              Featured Restaurants
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Approved kitchens ready to take your order today.
            </p>
          </div>
          <Link href="/restaurants">
            <Button variant="outline" size="sm">
              Browse all restaurants
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-6">
          {loading ? (
            <CardSkeleton count={6} />
          ) : error ? (
            <EmptyState
              icon={<AlertTriangle className="h-6 w-6" />}
              title="Could not connect to backend"
              description={error}
              action={
                <Button onClick={retryLoad}>
                  <RefreshCw className="h-4 w-4" />
                  Retry
                </Button>
              }
            />
          ) : restaurants.length === 0 ? (
            <EmptyState
              title="No restaurants available yet"
              description="Start your PizzaHub backend server or check back soon as new restaurants join."
              action={
                <Link href="/register?role=restaurant">
                  <Button>Register a Restaurant</Button>
                </Link>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Partner CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-stone-200 bg-stone-900 p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-bold">Own a pizza shop or kitchen?</h2>
            <p className="mt-1.5 max-w-xl text-sm text-stone-300">
              Reach hungry local customers, manage your menu categories, and
              streamline incoming orders with PizzaHub&apos;s Restaurant Portal.
            </p>
          </div>
          <Link href="/register?role=restaurant" className="shrink-0">
            <Button variant="secondary" size="lg">
              Become a Partner
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
