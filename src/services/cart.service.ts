import { API_ENDPOINTS } from "@/config/api";
import { apiClient } from "@/lib/api-client";
import type {
  AddToCartPayload,
  Cart,
  CartValidationResult,
  UpdateCartItemPayload,
} from "@/types/cart.types";

export const cartService = {
  getMyCart() {
    return apiClient.get<Cart>(API_ENDPOINTS.CART.MY);
  },

  addToCart(payload: AddToCartPayload) {
    return apiClient.post<Cart>(API_ENDPOINTS.CART.BASE, payload);
  },

  updateItemQuantity(foodId: string, payload: UpdateCartItemPayload) {
    return apiClient.patch<Cart>(API_ENDPOINTS.CART.ITEM(foodId), payload);
  },

  removeItem(foodId: string) {
    return apiClient.delete<Cart>(API_ENDPOINTS.CART.ITEM(foodId));
  },

  clearCart() {
    return apiClient.delete<void>(API_ENDPOINTS.CART.CLEAR);
  },

  validateCart() {
    return apiClient.get<CartValidationResult>(API_ENDPOINTS.CART.VALIDATE);
  },
};
