import { API_ENDPOINTS } from "@/config/api";
import { apiClient, extractList } from "@/lib/api-client";
import type { Favorite, FavoriteCheckResponse } from "@/types/favorite.types";

export const favoriteService = {
  add(restaurantId: string) {
    return apiClient.post<Favorite>(API_ENDPOINTS.FAVORITES.BASE, {
      restaurantId,
    });
  },

  async getMyFavorites() {
    const res = await apiClient.get<unknown>(API_ENDPOINTS.FAVORITES.MY);
    return extractList<Favorite>(res);
  },

  check(restaurantId: string) {
    return apiClient.get<FavoriteCheckResponse>(
      API_ENDPOINTS.FAVORITES.CHECK(restaurantId),
    );
  },

  remove(restaurantId: string) {
    return apiClient.delete<void>(
      API_ENDPOINTS.FAVORITES.BY_RESTAURANT(restaurantId),
    );
  },
};
