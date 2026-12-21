"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency, getFriendlyErrorMessage } from "@/lib/utils";
import { cartService } from "@/services/cart.service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/modal";
import { PageLoader } from "@/components/ui/spinner";

export default function CartPage() {
  const router = useRouter();
  const toast = useToast();
  const {
    cart,
    items,
    subtotal,
    isLoading,
    updateQuantity,
    removeItem,
    clearCart,
    refreshCart,
  } = useCart();

  const [validating, setValidating] = useState(false);
  const [validationIssues, setValidationIssues] = useState<string[]>([]);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleCheckout = async () => {
    setValidating(true);
    setValidationIssues([]);
    try {
      const res = await cartService.validateCart();
      const issues = res.issues ?? res.errors ?? [];
      const isValid = res.isValid ?? res.valid ?? issues.length === 0;
      if (!isValid || issues.length > 0) {
        setValidationIssues(
          issues.length > 0
            ? issues
            : ["Some items in your cart are unavailable or changed."],
        );
        await refreshCart();
        return;
      }
      router.push("/checkout");
    } catch (err) {
      toast.error(
        "Couldn't check cart availability",
        getFriendlyErrorMessage(err, "Please try proceeding to checkout again."),
      );
    } finally {
      setValidating(false);
    }
  };

  if (isLoading) return <PageLoader message="Loading your cart..." />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Your Cart</h1>
          {cart?.restaurant?.name && (
            <p className="mt-1 text-sm text-stone-500">
              Ordering from{" "}
              <Link
                href={`/restaurants/${cart.restaurant.id}`}
                className="font-semibold text-red-600 hover:underline"
              >
                {cart.restaurant.name}
              </Link>{" "}
              (one restaurant per cart)
            </p>
          )}
        </div>
        {items.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setConfirmClearOpen(true)}
            className="text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            Clear Cart
          </Button>
        )}
      </div>

      {validationIssues.length > 0 && (
        <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-amber-900">
                Please review cart updates before checkout:
              </p>
              <ul className="mt-1 list-disc pl-5 text-xs text-amber-800 space-y-0.5">
                {validationIssues.map((issue, idx) => (
                  <li key={idx}>{issue}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8">
        {items.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="h-6 w-6" />}
            title="Your cart is empty"
            description="Browse restaurants and add freshly baked dishes to start an order."
            action={
              <Link href="/restaurants">
                <Button>Browse Restaurants</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              {items.map((item) => {
                const food = item.food;
                const unitPrice =
                  item.unitPrice ??
                  item.price ??
                  food?.discountPrice ??
                  food?.price ??
                  0;
                const lineTotal =
                  item.subtotal ?? Number(unitPrice) * item.quantity;

                return (
                  <Card key={item.id || item.foodId}>
                    <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                          {food?.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={food.image}
                              alt={food.name || "Food"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-orange-400">
                              <UtensilsCrossed className="h-7 w-7" />
                            </div>
                          )}
                        </div>
                        <div>
                          <Link
                            href={`/foods/${item.foodId}`}
                            className="font-bold text-stone-900 hover:text-red-600"
                          >
                            {food?.name || "Menu Item"}
                          </Link>
                          <p className="mt-0.5 text-sm text-stone-500">
                            {formatCurrency(unitPrice)} each
                          </p>
                          {food && !food.isAvailable && (
                            <p className="mt-1 text-xs font-semibold text-rose-600">
                              Currently unavailable
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.foodId, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="p-2 text-stone-700 hover:text-stone-900 cursor-pointer"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-8 text-center text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.foodId, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="p-2 text-stone-700 hover:text-stone-900 cursor-pointer"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <span className="min-w-[76px] text-right font-bold text-stone-900">
                          {formatCurrency(lineTotal)}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeItem(item.foodId)}
                          aria-label="Remove item"
                          className="rounded-lg p-2 text-stone-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="lg:col-span-4">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm text-stone-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-stone-900">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  {typeof cart?.restaurant?.deliveryFee === "number" && (
                    <div className="flex items-center justify-between text-sm text-stone-600">
                      <span>Estimated delivery fee</span>
                      <span className="font-semibold text-stone-900">
                        {cart.restaurant.deliveryFee === 0
                          ? "Free"
                          : formatCurrency(cart.restaurant.deliveryFee)}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-stone-100 pt-3 flex items-center justify-between">
                    <span className="font-bold text-stone-900">Total</span>
                    <span className="text-xl font-extrabold text-stone-900">
                      {formatCurrency(
                        subtotal + (cart?.restaurant?.deliveryFee ?? 0),
                      )}
                    </span>
                  </div>

                  <Button
                    className="w-full"
                    size="lg"
                    isLoading={validating}
                    onClick={handleCheckout}
                  >
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={async () => {
          await clearCart();
          setConfirmClearOpen(false);
        }}
        title="Clear your cart?"
        description="All items currently in your cart will be removed."
        confirmLabel="Clear Cart"
      />
    </div>
  );
}
