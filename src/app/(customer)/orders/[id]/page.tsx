"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CreditCard, Star } from "lucide-react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import {
  formatCurrency,
  formatDate,
  getFriendlyErrorMessage,
  normalizeEnum,
  titleCaseEnum,
} from "@/lib/utils";
import { orderService } from "@/services/order.service";
import { paymentService } from "@/services/payment.service";
import { reviewService } from "@/services/review.service";
import type { Order } from "@/types/order.types";
import type { Payment } from "@/types/payment.types";
import {
  reviewSchema,
  type ReviewFormValues,
} from "@/validators/review.validator";
import { StarRating } from "@/components/shared/star-rating";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Textarea } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/modal";
import { PageLoader } from "@/components/ui/spinner";

export default function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const toast = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [payingStripe, setPayingStripe] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    try {
      const [orderData, payRes] = await Promise.allSettled([
        orderService.getById(id),
        paymentService.getByOrderId(id),
      ]);
      if (orderData.status === "fulfilled") {
        setOrder(orderData.value);
      }
      if (payRes.status === "fulfilled") {
        setPayment(payRes.value);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  const reviewForm = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5, comment: "" },
  });

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      await orderService.cancelMyOrder(id);
      toast.info("Order cancelled", "Your order has been cancelled.");
      setCancelOpen(false);
      await loadOrder();
    } catch (err) {
      toast.error(
        "Couldn't cancel order",
        getFriendlyErrorMessage(err, "This order may already be preparing."),
      );
    } finally {
      setCancelling(false);
    }
  };

  const handlePayWithStripe = async () => {
    if (!order) return;
    setPayingStripe(true);
    try {
      const session = await paymentService.createStripeCheckoutSession(order.id);
      const url = session.url || session.checkoutUrl;
      if (!url) throw new Error("Payment checkout link is unavailable right now.");
      window.location.href = url;
    } catch (err) {
      toast.error(
        "Couldn't start payment",
        getFriendlyErrorMessage(err, "Please try starting Stripe checkout again."),
      );
      setPayingStripe(false);
    }
  };

  const onSubmitReview = async (values: ReviewFormValues) => {
    if (!order) return;
    try {
      await reviewService.create({
        restaurantId: order.restaurantId,
        orderId: order.id,
        rating: values.rating,
        comment: values.comment || undefined,
      });
      setReviewSubmitted(true);
      toast.success("Thanks for your review!", "Your feedback helps other customers.");
    } catch (err) {
      toast.error(
        "Couldn't submit review",
        getFriendlyErrorMessage(err, "Please try submitting your review again."),
      );
    }
  };

  if (loading) return <PageLoader message="Loading order details..." />;

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <EmptyState
          title="Order not found"
          description="We could not locate this order."
          action={
            <Link href="/orders">
              <Button>Back to My Orders</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const normalizedStatus = normalizeEnum(order.status);
  const canCancel =
    normalizedStatus === "PENDING" || normalizedStatus === "CONFIRMED";
  const isDelivered = normalizedStatus === "DELIVERED";
  const activePayment = payment ?? order.payment;
  const needsStripePay =
    normalizeEnum(order.paymentMethod) === "STRIPE" &&
    normalizeEnum(activePayment?.status) !== "PAID" &&
    normalizedStatus !== "CANCELLED";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
              Order #{order.orderNumber || order.id.slice(0, 8)}
            </h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-stone-500">
            Placed on {formatDate(order.createdAt)} ·{" "}
            {order.restaurant?.name || "Restaurant"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {needsStripePay && (
            <Button onClick={handlePayWithStripe} isLoading={payingStripe}>
              <CreditCard className="h-4 w-4" />
              Complete Stripe Payment
            </Button>
          )}
          {canCancel && (
            <Button
              variant="outline"
              onClick={() => setCancelOpen(true)}
              className="text-rose-600 border-rose-200 hover:bg-rose-50"
            >
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      {/* Items & Payment */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Order Items</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {order.items?.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between border-b border-stone-100 pb-3 last:border-none last:pb-0 text-sm"
              >
                <div>
                  <p className="font-semibold text-stone-900">
                    {item.quantity}x {item.food?.name || "Food item"}
                  </p>
                  <p className="text-xs text-stone-500">
                    {formatCurrency(item.unitPrice ?? item.price)} each
                  </p>
                </div>
                <span className="font-bold text-stone-900">
                  {formatCurrency(
                    item.subtotal ??
                      Number(item.unitPrice ?? item.price) * item.quantity,
                  )}
                </span>
              </div>
            ))}

            <div className="space-y-1.5 border-t border-stone-200 pt-3 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {typeof order.deliveryFee === "number" && (
                <div className="flex justify-between text-stone-600">
                  <span>Delivery Fee</span>
                  <span>{formatCurrency(order.deliveryFee)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-stone-900 pt-1">
                <span>Total</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fulfillment & Payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-xs font-medium uppercase text-stone-400">
                Delivery Type
              </p>
              <p className="font-semibold text-stone-900">
                {titleCaseEnum(order.deliveryType)}
              </p>
            </div>
            {(order.address || order.deliveryAddress) && (
              <div>
                <p className="text-xs font-medium uppercase text-stone-400">
                  Address
                </p>
                <p className="text-stone-700">
                  {order.deliveryAddress ||
                    `${order.address?.street}, ${order.address?.city}`}
                </p>
              </div>
            )}
            <div>
              <p className="text-xs font-medium uppercase text-stone-400">
                Payment Method
              </p>
              <p className="font-semibold text-stone-900">
                {titleCaseEnum(order.paymentMethod)}
              </p>
            </div>
            {activePayment && (
              <div>
                <p className="text-xs font-medium uppercase text-stone-400">
                  Payment Status
                </p>
                <StatusBadge status={activePayment.status} className="mt-1" />
              </div>
            )}
            {order.notes && (
              <div>
                <p className="text-xs font-medium uppercase text-stone-400">
                  Notes
                </p>
                <p className="text-stone-600">{order.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Review after Delivery */}
      {isDelivered && !reviewSubmitted && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
              Rate Your Experience
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={reviewForm.handleSubmit(onSubmitReview)}
              className="space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-800">
                  Rating
                </label>
                <StarRating
                  value={reviewForm.watch("rating")}
                  onChange={(val) => reviewForm.setValue("rating", val)}
                  size="lg"
                />
              </div>
              <Textarea
                label="Review comment (optional)"
                placeholder="How was the food and delivery?"
                error={reviewForm.formState.errors.comment?.message}
                {...reviewForm.register("comment")}
              />
              <Button
                type="submit"
                isLoading={reviewForm.formState.isSubmitting}
              >
                Submit Review
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancelOrder}
        isLoading={cancelling}
        title="Cancel this order?"
        description="Are you sure you want to cancel this order? This action cannot be undone."
        confirmLabel="Yes, Cancel Order"
      />
    </div>
  );
}
