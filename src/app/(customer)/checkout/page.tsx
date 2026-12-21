"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Banknote,
  CreditCard,
  MapPin,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { cn, formatCurrency, getFriendlyErrorMessage } from "@/lib/utils";
import { addressService } from "@/services/address.service";
import { orderService } from "@/services/order.service";
import { paymentService } from "@/services/payment.service";
import type { Address } from "@/types/address.types";
import {
  checkoutOrderSchema,
  type CheckoutOrderFormValues,
} from "@/validators/order.validator";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Textarea } from "@/components/ui/input";
import { PageLoader } from "@/components/ui/spinner";

export default function CheckoutPage() {
  const router = useRouter();
  const toast = useToast();
  const { cart, items, subtotal, isLoading: cartLoading, refreshCart } = useCart();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutOrderFormValues>({
    resolver: zodResolver(checkoutOrderSchema),
    defaultValues: {
      deliveryType: "DELIVERY",
      paymentMethod: "COD",
      addressId: "",
      notes: "",
    },
  });

  const deliveryType = watch("deliveryType");
  const paymentMethod = watch("paymentMethod");
  const selectedAddressId = watch("addressId");

  useEffect(() => {
    setLoadingAddresses(true);
    addressService
      .getMyAddresses()
      .then((list) => {
        const arr = Array.isArray(list) ? list : [];
        setAddresses(arr);
        const def = arr.find((a) => a.isDefault) ?? arr[0];
        if (def) setValue("addressId", def.id);
      })
      .catch(() => setAddresses([]))
      .finally(() => setLoadingAddresses(false));
  }, [setValue]);

  const deliveryFee =
    deliveryType === "DELIVERY" ? (cart?.restaurant?.deliveryFee ?? 0) : 0;
  const totalAmount = subtotal + deliveryFee;

  const onSubmit = async (values: CheckoutOrderFormValues) => {
    setSubmitting(true);
    try {
      const order = await orderService.create({
        deliveryType: values.deliveryType,
        paymentMethod: values.paymentMethod,
        addressId:
          values.deliveryType === "DELIVERY" ? values.addressId : undefined,
        notes: values.notes || undefined,
      });

      if (values.paymentMethod === "STRIPE") {
        const session = await paymentService.createStripeCheckoutSession(
          order.id,
        );
        const checkoutUrl = session.url || session.checkoutUrl;
        if (!checkoutUrl) {
          throw new Error("Stripe checkout URL was not returned");
        }
        window.location.href = checkoutUrl;
        return;
      }

      await refreshCart();
      toast.success("Order placed!", "The restaurant has received your order.");
      router.push(`/orders/${order.id}`);
    } catch (err) {
      toast.error(
        "Couldn't place order",
        getFriendlyErrorMessage(err, "Please check your delivery details and try again."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (cartLoading || loadingAddresses) {
    return <PageLoader message="Preparing checkout..." />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Your cart is empty"
          description="Add some items before checking out."
          action={
            <Link href="/restaurants">
              <Button>Browse Restaurants</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-stone-900">Checkout</h1>
      <p className="mt-1 text-sm text-stone-500">
        Choose how you want to receive and pay for your order.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-8 grid gap-6 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-8">
          {/* Fulfillment Type */}
          <Card>
            <CardHeader>
              <CardTitle>1. Delivery or Pickup</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setValue("deliveryType", "DELIVERY")}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors cursor-pointer",
                  deliveryType === "DELIVERY"
                    ? "border-red-600 bg-red-50/70"
                    : "border-stone-200 hover:bg-stone-50",
                )}
              >
                <Truck className="h-5 w-5 text-red-600" />
                <div>
                  <p className="font-semibold text-stone-900">Delivery</p>
                  <p className="text-xs text-stone-500">
                    Delivered to your saved address
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setValue("deliveryType", "PICKUP")}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors cursor-pointer",
                  deliveryType === "PICKUP"
                    ? "border-red-600 bg-red-50/70"
                    : "border-stone-200 hover:bg-stone-50",
                )}
              >
                <Store className="h-5 w-5 text-red-600" />
                <div>
                  <p className="font-semibold text-stone-900">Pickup</p>
                  <p className="text-xs text-stone-500">
                    Collect directly at the restaurant
                  </p>
                </div>
              </button>
            </CardContent>
          </Card>

          {/* Delivery Address */}
          {deliveryType === "DELIVERY" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>2. Delivery Address</CardTitle>
                <Link
                  href="/addresses"
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  + Manage addresses
                </Link>
              </CardHeader>
              <CardContent>
                {addresses.length === 0 ? (
                  <EmptyState
                    icon={<MapPin className="h-5 w-5" />}
                    title="No saved addresses"
                    description="Add a delivery address first or switch to Pickup."
                    action={
                      <Link href="/addresses">
                        <Button size="sm">Add Address</Button>
                      </Link>
                    }
                  />
                ) : (
                  <div className="space-y-2.5">
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-colors",
                          selectedAddressId === addr.id
                            ? "border-red-600 bg-red-50/60"
                            : "border-stone-200 hover:bg-stone-50",
                        )}
                      >
                        <input
                          type="radio"
                          value={addr.id}
                          checked={selectedAddressId === addr.id}
                          onChange={() => setValue("addressId", addr.id)}
                          className="mt-1 h-4 w-4 text-red-600"
                        />
                        <div className="text-sm">
                          <p className="font-semibold text-stone-900">
                            {addr.label || "Address"}{" "}
                            {addr.isDefault && (
                              <span className="ml-1 text-xs font-medium text-red-600">
                                (Default)
                              </span>
                            )}
                          </p>
                          <p className="text-stone-600">
                            {addr.street}
                            {addr.apartment ? `, ${addr.apartment}` : ""},{" "}
                            {addr.city}
                          </p>
                        </div>
                      </label>
                    ))}
                    {errors.addressId?.message && (
                      <p className="text-xs font-medium text-rose-600">
                        {errors.addressId.message}
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle>
                {deliveryType === "DELIVERY" ? "3." : "2."} Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setValue("paymentMethod", "COD")}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors cursor-pointer",
                  paymentMethod === "COD"
                    ? "border-red-600 bg-red-50/70"
                    : "border-stone-200 hover:bg-stone-50",
                )}
              >
                <Banknote className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="font-semibold text-stone-900">
                    Cash on Delivery
                  </p>
                  <p className="text-xs text-stone-500">
                    Pay in cash when your order arrives
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setValue("paymentMethod", "STRIPE")}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors cursor-pointer",
                  paymentMethod === "STRIPE"
                    ? "border-red-600 bg-red-50/70"
                    : "border-stone-200 hover:bg-stone-50",
                )}
              >
                <CreditCard className="h-5 w-5 text-indigo-600" />
                <div>
                  <p className="font-semibold text-stone-900">
                    Pay with Stripe
                  </p>
                  <p className="text-xs text-stone-500">
                    Secure card checkout via Stripe
                  </p>
                </div>
              </button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Order Notes (Optional)</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Extra napkins, crispy crust, gate code..."
                error={errors.notes?.message}
                {...register("notes")}
              />
            </CardContent>
          </Card>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                {items.map((item) => {
                  const unit =
                    item.unitPrice ??
                    item.price ??
                    item.food?.discountPrice ??
                    item.food?.price ??
                    0;
                  return (
                    <div
                      key={item.id || item.foodId}
                      className="flex justify-between gap-2 text-stone-600"
                    >
                      <span className="truncate">
                        {item.quantity}x {item.food?.name || "Item"}
                      </span>
                      <span className="shrink-0 font-medium text-stone-900">
                        {formatCurrency(Number(unit) * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 border-t border-stone-100 pt-3 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Delivery Fee</span>
                  <span>
                    {deliveryFee === 0 ? "Free" : formatCurrency(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-stone-100 pt-2 text-base font-bold text-stone-900">
                  <span>Total</span>
                  <span>{formatCurrency(totalAmount)}</span>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                isLoading={submitting}
              >
                {paymentMethod === "STRIPE"
                  ? "Continue to Stripe Checkout"
                  : "Place Order (COD)"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
