import React from "react";
import Link from "next/link";
import { Pizza } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 text-stone-900">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-600 text-white">
                <Pizza className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold">
                Pizza<span className="text-red-600">Hub</span>
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm text-stone-500">
              One platform, multiple local restaurants, better food experiences.
              Discover top kitchens, order fresh meals, and track every step.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-900">
              Explore
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-stone-600">
              <li>
                <Link href="/restaurants" className="hover:text-red-600">
                  Browse Restaurants
                </Link>
              </li>
              <li>
                <Link href="/foods" className="hover:text-red-600">
                  Explore Menu Items
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-red-600">
                  Track Orders
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-900">
              Partners
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-stone-600">
              <li>
                <Link href="/register?role=restaurant" className="hover:text-red-600">
                  Register a Restaurant
                </Link>
              </li>
              <li>
                <Link href="/restaurant/dashboard" className="hover:text-red-600">
                  Restaurant Dashboard
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-red-600">
                  Account Sign In
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-stone-100 pt-6 text-xs text-stone-500 sm:flex-row">
          <p>© {new Date().getFullYear()} PizzaHub. All rights reserved.</p>
          <p>Freshly baked ordering experience</p>
        </div>
      </div>
    </footer>
  );
}
