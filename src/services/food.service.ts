import { API_ENDPOINTS } from "@/config/api";
import { apiClient, apiRequestWithMeta, extractList } from "@/lib/api-client";
import { buildQueryString } from "@/lib/utils";
import type {
  CreateFoodPayload,
  Food,
  FoodFilters,
  UpdateFoodPayload,
} from "@/types/food.types";

export const foodService = {
  getByRestaurant(restaurantId: string, filters?: FoodFilters) {
    const qs = buildQueryString(
      filters as Record<string, string | number | boolean | undefined>,
    );
    return apiRequestWithMeta<Food[]>(
      `${API_ENDPOINTS.FOODS.BY_RESTAURANT(restaurantId)}${qs}`,
    );
  },

  async getByMenuCategory(menuCategoryId: string) {
    const res = await apiClient.get<unknown>(
      API_ENDPOINTS.FOODS.BY_MENU_CATEGORY(menuCategoryId),
    );
    return extractList<Food>(res);
  },

  getById(id: string) {
    return apiClient.get<Food>(API_ENDPOINTS.FOODS.BY_ID(id));
  },

  // Restaurant Owner
  create(payload: CreateFoodPayload) {
    return apiClient.post<Food>(API_ENDPOINTS.FOODS.BASE, payload);
  },

  getMyFoods(filters?: FoodFilters) {
    const qs = buildQueryString(
      filters as Record<string, string | number | boolean | undefined>,
    );
    return apiRequestWithMeta<Food[]>(`${API_ENDPOINTS.FOODS.MY}${qs}`);
  },

  async getMyDeletedFoods() {
    const res = await apiClient.get<unknown>(API_ENDPOINTS.FOODS.MY_DELETED);
    return extractList<Food>(res);
  },

  update(id: string, payload: UpdateFoodPayload) {
    return apiClient.patch<Food>(API_ENDPOINTS.FOODS.BY_ID(id), payload);
  },

  updateAvailability(id: string, isAvailable: boolean) {
    return apiClient.patch<Food>(API_ENDPOINTS.FOODS.AVAILABILITY(id), {
      isAvailable,
    });
  },

  softDelete(id: string) {
    return apiClient.delete<void>(API_ENDPOINTS.FOODS.BY_ID(id));
  },

  restore(id: string) {
    return apiClient.patch<Food>(API_ENDPOINTS.FOODS.RESTORE(id));
  },

  permanentlyDelete(id: string) {
    return apiClient.delete<void>(API_ENDPOINTS.FOODS.PERMANENT(id));
  },

  // Admin
  getAllForAdmin(filters?: FoodFilters) {
    const qs = buildQueryString(
      filters as Record<string, string | number | boolean | undefined>,
    );
    return apiRequestWithMeta<Food[]>(
      `${API_ENDPOINTS.FOODS.ADMIN_ALL}${qs}`,
    );
  },

  updateStatusForAdmin(id: string, isAvailable: boolean) {
    return apiClient.patch<Food>(API_ENDPOINTS.FOODS.ADMIN_STATUS(id), {
      isAvailable,
    });
  },

  softDeleteForAdmin(id: string) {
    return apiClient.delete<void>(API_ENDPOINTS.FOODS.ADMIN_BY_ID(id));
  },

  restoreForAdmin(id: string) {
    return apiClient.patch<Food>(API_ENDPOINTS.FOODS.ADMIN_RESTORE(id));
  },

  permanentlyDeleteForAdmin(id: string) {
    return apiClient.delete<void>(API_ENDPOINTS.FOODS.ADMIN_PERMANENT(id));
  },
};
