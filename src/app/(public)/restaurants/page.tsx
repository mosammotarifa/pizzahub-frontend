"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Filter, Search, X } from "lucide-react";
import { categoryService } from "@/services/category.service";
import { restaurantService } from "@/services/restaurant.service";
import type { Category } from "@/types/category.types";
import type { Restaurant } from "@/types/restaurant.types";
import { RestaurantCard } from "@/components/restaurant/restaurant-card";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { CardSkeleton, PageLoader } from "@/components/ui/spinner";

function RestaurantsListContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [categoryId, setCategoryId] = useState(
    searchParams.get("categoryId") || "",
  );
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [openFilter, setOpenFilter] = useState(
    searchParams.get("isOpen") || "all",
  );
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    categoryService
      .getAll({ isActive: true })
      .then((data) => {
        if (Array.isArray(data)) setCategories(data);
      })
      .catch(() => {});
  }, []);

  const fetchRestaurants = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    restaurantService
      .getAll({
        search: search.trim() || undefined,
        categoryId: categoryId || undefined,
        city: city.trim() || undefined,
        isOpen:
          openFilter === "open"
            ? true
            : openFilter === "closed"
              ? false
              : undefined,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!active) return;
        setRestaurants(Array.isArray(res.data) ? res.data : []);
        setTotalPages(res.meta?.totalPages || 1);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load restaurants",
        );
        setRestaurants([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, categoryId, city, openFilter, page, reloadKey]);

  const handleReset = () => {
    setSearch("");
    setCategoryId("");
    setCity("");
    setOpenFilter("all");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Restaurants</h1>
          <p className="mt-1 text-sm text-stone-500">
            Browse approved kitchens, filter by category or city, and check live
            open status.
          </p>
        </div>
        {(search || categoryId || city || openFilter !== "all") && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <X className="h-4 w-4" />
            Clear filters
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="mt-6 grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Input
            placeholder="Search by restaurant name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Search className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-stone-400" />
        </div>

        <Select
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        <Input
          placeholder="Filter by city..."
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setPage(1);
          }}
        />

        <Select
          value={openFilter}
          onChange={(e) => {
            setOpenFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by open status"
        >
          <option value="all">Open & Closed</option>
          <option value="open">Open Now</option>
          <option value="closed">Closed</option>
        </Select>
      </div>

      {/* Results */}
      <div className="mt-8">
        {loading ? (
          <CardSkeleton count={6} />
        ) : error ? (
          <EmptyState
            icon={<Filter className="h-6 w-6" />}
            title="Could not load restaurants"
            description={error}
            action={<Button onClick={fetchRestaurants}>Retry</Button>}
          />
        ) : restaurants.length === 0 ? (
          <EmptyState
            title="No matching restaurants found"
            description="Try adjusting your search query, city, or category filters."
            action={
              <Button variant="outline" onClick={handleReset}>
                Reset filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default function RestaurantsPage() {
  return (
    <Suspense fallback={<PageLoader message="Loading restaurants..." />}>
      <RestaurantsListContent />
    </Suspense>
  );
}
