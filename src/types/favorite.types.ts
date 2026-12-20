import type { Restaurant } from "./restaurant.types";

export interface Favorite {
  id: string;
  userId?: string;
  restaurantId: string;
  restaurant?: Restaurant;
  createdAt?: string;
}

export interface FavoriteCheckResponse {
  isFavorite: boolean;
}
