"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Pizza,
  ShoppingBag,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { AUTH_ROUTES, ROLE_DEFAULT_REDIRECT } from "@/config/auth";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { user, role, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const toast = useToast();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.info("Signed out", "You have been logged out safely.");
      setMobileOpen(false);
      router.push("/");
    } catch {
      toast.error("Couldn't sign out", "Please try logging out again.");
    }
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/restaurants", label: "Restaurants" },
    { href: "/foods", label: "Foods" },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-stone-900 transition-opacity hover:opacity-90"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
            <Pizza className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">
            Pizza<span className="text-red-600">Hub</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                isActive(link.href)
                  ? "bg-red-50 text-red-700"
                  : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
              )}
            >
              {link.label}
            </Link>
          ))}
          {isAuthenticated && role === "customer" && (
            <>
              <Link
                href="/orders"
                className={cn(
                  "rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                  isActive("/orders")
                    ? "bg-red-50 text-red-700"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
                )}
              >
                My Orders
              </Link>
              <Link
                href="/favorites"
                className={cn(
                  "rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                  isActive("/favorites")
                    ? "bg-red-50 text-red-700"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
                )}
              >
                Favorites
              </Link>
            </>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {isAuthenticated && role === "customer" && (
            <Link
              href="/cart"
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-50"
            >
              <ShoppingCart className="h-4 w-4 text-red-600" />
              <span>Cart</span>
              {itemCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-semibold text-white">
                  {itemCount}
                </span>
              )}
            </Link>
          )}

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              {(role === "restaurant" || role === "admin") && (
                <Link href={ROLE_DEFAULT_REDIRECT[role]}>
                  <Button variant="secondary" size="sm">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
              )}
              {role === "customer" && (
                <>
                  <Link
                    href="/addresses"
                    title="Saved Addresses"
                    className="rounded-xl p-2 text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                  >
                    <MapPin className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 rounded-xl border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-800 hover:bg-stone-50"
                  >
                    <User className="h-4 w-4 text-stone-500" />
                    <span className="max-w-[110px] truncate">{user.name}</span>
                  </Link>
                </>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">Logout</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href={AUTH_ROUTES.LOGIN}>
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link href={AUTH_ROUTES.REGISTER}>
                <Button size="sm">Sign up</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 md:hidden">
          {isAuthenticated && role === "customer" && (
            <Link
              href="/cart"
              className="relative rounded-xl border border-stone-200 p-2 text-stone-700"
              aria-label="Cart"
            >
              <ShoppingCart className="h-5 w-5 text-red-600" />
              {itemCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation"
            className="rounded-xl border border-stone-200 p-2 text-stone-700 hover:bg-stone-50"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-medium",
                  isActive(link.href)
                    ? "bg-red-50 text-red-700"
                    : "text-stone-700 hover:bg-stone-100",
                )}
              >
                {link.label}
              </Link>
            ))}

            {isAuthenticated && role === "customer" && (
              <>
                <Link
                  href="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  <ShoppingBag className="h-4 w-4" /> My Orders
                </Link>
                <Link
                  href="/favorites"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  <Heart className="h-4 w-4" /> Favorites
                </Link>
                <Link
                  href="/addresses"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  <MapPin className="h-4 w-4" /> Addresses
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  <User className="h-4 w-4" /> Profile
                </Link>
              </>
            )}

            {isAuthenticated && (role === "restaurant" || role === "admin") && (
              <Link
                href={ROLE_DEFAULT_REDIRECT[role]}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-sm font-semibold text-amber-800"
              >
                <LayoutDashboard className="h-4 w-4" /> Go to Dashboard
              </Link>
            )}

            <div className="mt-3 border-t border-stone-100 pt-3">
              {isAuthenticated ? (
                <Button
                  variant="outline"
                  className="w-full justify-center"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" /> Logout
                </Button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={AUTH_ROUTES.LOGIN}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Button variant="outline" className="w-full">
                      Log in
                    </Button>
                  </Link>
                  <Link
                    href={AUTH_ROUTES.REGISTER}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Button className="w-full">Sign up</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
