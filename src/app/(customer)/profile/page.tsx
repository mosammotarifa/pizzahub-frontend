"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useProfile } from "@/hooks/use-profile";
import { useToast } from "@/hooks/use-toast";
import { formatShortDate, getFriendlyErrorMessage } from "@/lib/utils";
import { reviewService } from "@/services/review.service";
import type { Review } from "@/types/review.types";
import {
  profileSchema,
  type ProfileFormValues,
} from "@/validators/profile.validator";
import {
  reviewSchema,
  type ReviewFormValues,
} from "@/validators/review.validator";
import { ImageUpload } from "@/components/shared/image-upload";
import { StarRating } from "@/components/shared/star-rating";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Textarea } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";

export default function CustomerProfilePage() {
  const { profile, isUpdating, updateProfile } = useProfile();
  const toast = useToast();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile?.name || "",
      phone: profile?.phone || "",
      image: profile?.image || "",
    },
  });

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name || "",
        phone: profile.phone || "",
        image: profile.image || "",
      });
    }
  }, [profile, reset]);

  const imageValue = watch("image");

  const loadReviews = useCallback(async () => {
    setReviewsLoading(true);
    try {
      const data = await reviewService.getMyReviews();
      setReviews(Array.isArray(data) ? data : []);
    } catch {
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const onSaveProfile = async (values: ProfileFormValues) => {
    await updateProfile({
      name: values.name,
      phone: values.phone || undefined,
      image: values.image || undefined,
    });
  };

  const reviewForm = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5, comment: "" },
  });

  const openEditReview = (rev: Review) => {
    setEditingReview(rev);
    reviewForm.reset({ rating: rev.rating, comment: rev.comment || "" });
  };

  const onSaveReview = async (values: ReviewFormValues) => {
    if (!editingReview) return;
    try {
      await reviewService.update(editingReview.id, {
        rating: values.rating,
        comment: values.comment || undefined,
      });
      toast.success("Review updated", "Your changes have been saved.");
      setEditingReview(null);
      await loadReviews();
    } catch (err) {
      toast.error(
        "Couldn't update review",
        getFriendlyErrorMessage(err, "Please try saving your review again."),
      );
    }
  };

  const handleDeleteReview = async () => {
    if (!deletingReviewId) return;
    try {
      await reviewService.deleteMyReview(deletingReviewId);
      toast.info("Review deleted", "Your review has been removed.");
      setDeletingReviewId(null);
      await loadReviews();
    } catch (err) {
      toast.error(
        "Couldn't delete review",
        getFriendlyErrorMessage(err, "Please try deleting this review again."),
      );
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">My Profile</h1>
        <p className="mt-1 text-sm text-stone-500">
          Update your personal details, avatar, and manage your restaurant reviews.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>
            Signed in as {profile?.email}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-5">
            <ImageUpload
              context="profiles"
              label="Profile Photo"
              value={imageValue || ""}
              onChange={(url) => setValue("image", url, { shouldDirty: true })}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full name"
                error={errors.name?.message}
                {...register("name")}
              />
              <Input
                label="Phone number"
                placeholder="+1 555 000 1234"
                error={errors.phone?.message}
                {...register("phone")}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <Link
                href="/addresses"
                className="text-sm font-semibold text-red-600 hover:underline"
              >
                Manage delivery addresses →
              </Link>
              <Button type="submit" isLoading={isUpdating}>
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Personal Reviews */}
      <Card>
        <CardHeader>
          <CardTitle>My Reviews</CardTitle>
          <CardDescription>
            Feedback you&apos;ve shared on completed orders.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {reviewsLoading ? (
            <p className="text-sm text-stone-500">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <EmptyState
              title="No reviews submitted yet"
              description="After an order is delivered, you can rate the restaurant from your order details page."
            />
          ) : (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-stone-200 p-4 sm:flex-row sm:items-start"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/restaurants/${rev.restaurantId}`}
                        className="font-semibold text-stone-900 hover:text-red-600"
                      >
                        {rev.restaurant?.name || "Restaurant"}
                      </Link>
                      <span className="text-xs text-stone-400">
                        {formatShortDate(rev.createdAt)}
                      </span>
                    </div>
                    <StarRating value={rev.rating} size="sm" className="mt-1" />
                    {rev.comment && (
                      <p className="mt-2 text-sm text-stone-600">
                        {rev.comment}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditReview(rev)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-rose-600 hover:bg-rose-50"
                      onClick={() => setDeletingReviewId(rev.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Review Modal */}
      <Modal
        open={Boolean(editingReview)}
        onClose={() => setEditingReview(null)}
        title="Edit Review"
      >
        <form
          onSubmit={reviewForm.handleSubmit(onSaveReview)}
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
            label="Comment"
            error={reviewForm.formState.errors.comment?.message}
            {...reviewForm.register("comment")}
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setEditingReview(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={reviewForm.formState.isSubmitting}
            >
              Save Review
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingReviewId)}
        onClose={() => setDeletingReviewId(null)}
        onConfirm={handleDeleteReview}
        title="Delete review?"
        description="This will remove your review from the restaurant page."
        confirmLabel="Delete"
      />
    </div>
  );
}
