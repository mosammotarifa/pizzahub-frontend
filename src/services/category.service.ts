import { API_ENDPOINTS } from "@/config/api";
import { apiClient } from "@/lib/api-client";
import { buildQueryString } from "@/lib/utils";
import type {
  Category,
  CreateCategoryPayload,
  CreateMenuCategoryPayload,
  MenuCategory,
  UpdateCategoryPayload,
  UpdateMenuCategoryPayload,
} from "@/types/category.types";

export const categoryService = {
  // Global Categories
  getAll(params?: { isActive?: boolean; search?: string }) {
    const qs = buildQueryString(params);
    return apiClient.get<Category[]>(`${API_ENDPOINTS.CATEGORIES.BASE}${qs}`);
  },

  getById(id: string) {
    return apiClient.get<Category>(API_ENDPOINTS.CATEGORIES.BY_ID(id));
  },

  create(payload: CreateCategoryPayload) {
    return apiClient.post<Category>(API_ENDPOINTS.CATEGORIES.BASE, payload);
  },

  update(id: string, payload: UpdateCategoryPayload) {
    return apiClient.patch<Category>(
      API_ENDPOINTS.CATEGORIES.BY_ID(id),
      payload,
    );
  },

  updateStatus(id: string, isActive: boolean) {
    return apiClient.patch<Category>(API_ENDPOINTS.CATEGORIES.STATUS(id), {
      isActive,
    });
  },

  softDelete(id: string) {
    return apiClient.delete<void>(API_ENDPOINTS.CATEGORIES.BY_ID(id));
  },

  permanentlyDelete(id: string) {
    return apiClient.delete<void>(API_ENDPOINTS.CATEGORIES.PERMANENT(id));
  },

  // Restaurant Menu Categories
  getMyMenuCategories() {
    return apiClient.get<MenuCategory[]>(API_ENDPOINTS.MENU_CATEGORIES.MY);
  },

  getMenuCategoriesByRestaurant(restaurantId: string) {
    return apiClient.get<MenuCategory[]>(
      API_ENDPOINTS.MENU_CATEGORIES.BY_RESTAURANT(restaurantId),
    );
  },

  createMenuCategory(payload: CreateMenuCategoryPayload) {
    return apiClient.post<MenuCategory>(
      API_ENDPOINTS.MENU_CATEGORIES.BASE,
      payload,
    );
  },

  updateMenuCategory(id: string, payload: UpdateMenuCategoryPayload) {
    return apiClient.patch<MenuCategory>(
      API_ENDPOINTS.MENU_CATEGORIES.BY_ID(id),
      payload,
    );
  },

  updateMenuCategoryStatus(id: string, isActive: boolean) {
    return apiClient.patch<MenuCategory>(
      API_ENDPOINTS.MENU_CATEGORIES.STATUS(id),
      { isActive },
    );
  },

  permanentlyDeleteMenuCategory(id: string) {
    return apiClient.delete<void>(API_ENDPOINTS.MENU_CATEGORIES.PERMANENT(id));
  },
};
