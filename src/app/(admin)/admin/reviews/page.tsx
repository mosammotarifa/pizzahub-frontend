"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MessageSquare, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatShortDate, getFriendlyErrorMessage } from "@/lib/utils";
import { reviewService } from "@/services/review.service";
import type { Review } from "@/types/review.types";
import { Pagination } from "@/components/shared/pagination";
import { StarRating } from "@/components/shared/star-rating";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/modal";
import { PageLoader } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminReviewsPage() {
  const toast = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [ratingFilter, setRatingFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loadReviews = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    reviewService
      .getAllForAdmin({
        rating: ratingFilter ? Number(ratingFilter) : undefined,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!active) return;
        setReviews(Array.isArray(res.data) ? res.data : []);
        setTotalPages(res.meta?.totalPages || 1);
      })
      .catch(() => {
        if (active) setReviews([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ratingFilter, page, reloadKey]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await reviewService.deleteForAdmin(deleteId);
      toast.info("Review removed", "The review has been permanently deleted.");
      setDeleteId(null);
      await loadReviews();
    } catch (err) {
      toast.error(
        "Couldn't delete review",
        getFriendlyErrorMessage(err, "Please try deleting this review again."),
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            Review Moderation
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Monitor customer feedback across restaurants and remove
            inappropriate reviews.
          </p>
        </div>

        <div className="w-full sm:w-44">
          <Select
            value={ratingFilter}
            onChange={(e) => {
              setRatingFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </Select>
        </div>
      </div>

      {loading ? (
        <PageLoader message="Loading customer reviews..." />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-6 w-6" />}
          title="No reviews found"
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Restaurant</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Comment</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reviews.map((rev) => (
                <TableRow key={rev.id}>
                  <TableCell className="font-medium text-stone-900">
                    {rev.customer?.name || rev.user?.name || "Customer"}
                  </TableCell>
                  <TableCell>{rev.restaurant?.name || "—"}</TableCell>
                  <TableCell>
                    <StarRating value={rev.rating} size="sm" />
                  </TableCell>
                  <TableCell className="max-w-xs truncate text-stone-600">
                    {rev.comment || "—"}
                  </TableCell>
                  <TableCell className="text-xs text-stone-500">
                    {formatShortDate(rev.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-rose-600 hover:bg-rose-50"
                      onClick={() => setDeleteId(rev.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete this review?"
        description="This review will be permanently removed from the platform."
        confirmLabel="Delete Review"
      />
    </div>
  );
}
