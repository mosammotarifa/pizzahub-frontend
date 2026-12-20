import { API_ENDPOINTS } from "@/config/api";
import { apiClient, apiRequestWithMeta } from "@/lib/api-client";
import { buildQueryString } from "@/lib/utils";
import type {
  CreateReviewPayload,
  Review,
  UpdateReviewPayload,
} from "@/types/review.types";

export const reviewService = {
  create(payload: CreateReviewPayload) {
    return apiClient.post<Review>(API_ENDPOINTS.REVIEWS.BASE, payload);
  },

  getMyReviews() {
    return apiClient.get<Review[]>(API_ENDPOINTS.REVIEWS.MY);
  },

  getByRestaurant(restaurantId: string, params?: { page?: number; limit?: number }) {
    const qs = buildQueryString(params);
    return apiRequestWithMeta<Review[]>(
      `${API_ENDPOINTS.REVIEWS.BY_RESTAURANT(restaurantId)}${qs}`,
    );
  },

  update(id: string, payload: UpdateReviewPayload) {
    return apiClient.patch<Review>(API_ENDPOINTS.REVIEWS.BY_ID(id), payload);
  },

  deleteMyReview(id: string) {
    return apiClient.delete<void>(API_ENDPOINTS.REVIEWS.BY_ID(id));
  },

  // Admin
  getAllForAdmin(params?: { page?: number; limit?: number; rating?: number }) {
    const qs = buildQueryString(params);
    return apiRequestWithMeta<Review[]>(
      `${API_ENDPOINTS.REVIEWS.ADMIN_ALL}${qs}`,
    );
  },

  deleteForAdmin(id: string) {
    return apiClient.delete<void>(API_ENDPOINTS.REVIEWS.ADMIN_BY_ID(id));
  },
};
