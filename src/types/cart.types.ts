import type { Food } from "./food.types";
import type { Restaurant } from "./restaurant.types";

export interface CartItem {
  id: string;
  cartId?: string;
  foodId: string;
  quantity: number;
  price?: number;
  unitPrice?: number;
  subtotal?: number;
  food?: Food;
}

export interface Cart {
  id?: string;
  userId?: string;
  restaurantId?: string | null;
  restaurant?: Pick<Restaurant, "id" | "name" | "image" | "isOpen" | "deliveryFee"> | null;
  items: CartItem[];
  subtotal?: number;
  totalAmount?: number;
  totalItems?: number;
}

export interface AddToCartPayload {
  foodId: string;
  quantity: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
}

export interface CartValidationResult {
  isValid: boolean;
  valid?: boolean;
  issues?: string[];
  errors?: string[];
  cart?: Cart;
  subtotal?: number;
}
