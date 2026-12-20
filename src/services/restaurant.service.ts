import { API_ENDPOINTS } from "@/config/api";
import { apiClient, apiRequestWithMeta } from "@/lib/api-client";
import { buildQueryString } from "@/lib/utils";
import type {
  CreateRestaurantPayload,
  Restaurant,
  RestaurantApprovalStatus,
  RestaurantFilters,
  UpdateRestaurantPayload,
} from "@/types/restaurant.types";

export const restaurantService = {
  getAll(filters?: RestaurantFilters) {
    const qs = buildQueryString(
      filters as Record<string, string | number | boolean | undefined>,
    );
    return apiRequestWithMeta<Restaurant[]>(
      `${API_ENDPOINTS.RESTAURANTS.BASE}${qs}`,
    );
  },

  getById(id: string) {
    return apiClient.get<Restaurant>(API_ENDPOINTS.RESTAURANTS.BY_ID(id));
  },

  create(payload: CreateRestaurantPayload) {
    return apiClient.post<Restaurant>(API_ENDPOINTS.RESTAURANTS.BASE, payload);
  },

  getMyRestaurant() {
    return apiClient.get<Restaurant>(API_ENDPOINTS.RESTAURANTS.MY);
  },

  updateMyRestaurant(payload: UpdateRestaurantPayload) {
    return apiClient.patch<Restaurant>(API_ENDPOINTS.RESTAURANTS.MY, payload);
  },

  updateMyStatus(isOpen: boolean) {
    return apiClient.patch<Restaurant>(API_ENDPOINTS.RESTAURANTS.MY_STATUS, {
      isOpen,
    });
  },

  // Admin
  getAllForAdmin(filters?: RestaurantFilters) {
    const qs = buildQueryString(
      filters as Record<string, string | number | boolean | undefined>,
    );
    return apiRequestWithMeta<Restaurant[]>(
      `${API_ENDPOINTS.RESTAURANTS.ADMIN_ALL}${qs}`,
    );
  },

  getByIdForAdmin(id: string) {
    return apiClient.get<Restaurant>(
      API_ENDPOINTS.RESTAURANTS.ADMIN_BY_ID(id),
    );
  },

  updateApproval(id: string, approvalStatus: RestaurantApprovalStatus) {
    return apiClient.patch<Restaurant>(
      API_ENDPOINTS.RESTAURANTS.ADMIN_APPROVAL(id),
      { approvalStatus, status: approvalStatus },
    );
  },

  deleteForAdmin(id: string) {
    return apiClient.delete<void>(API_ENDPOINTS.RESTAURANTS.ADMIN_BY_ID(id));
  },
};
