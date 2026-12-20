import type { Address } from "./address.types";
import type { Food } from "./food.types";
import type { Payment } from "./payment.types";
import type { Restaurant } from "./restaurant.types";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type DeliveryType = "DELIVERY" | "PICKUP" | "delivery" | "pickup";

export type PaymentMethod = "COD" | "STRIPE" | "cod" | "stripe";

export interface OrderItem {
  id: string;
  foodId: string;
  quantity: number;
  price: number;
  unitPrice?: number;
  subtotal?: number;
  food?: Pick<Food, "id" | "name" | "image" | "price">;
}

export interface Order {
  id: string;
  orderNumber?: string;
  customerId?: string;
  restaurantId: string;
  addressId?: string | null;
  deliveryType: DeliveryType;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  subtotal: number;
  deliveryFee?: number;
  tax?: number;
  totalAmount: number;
  notes?: string | null;
  deliveryAddress?: string | null;
  address?: Address | null;
  customer?: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
  } | null;
  restaurant?: Pick<Restaurant, "id" | "name" | "image" | "phone" | "address" | "city"> | null;
  items: OrderItem[];
  payment?: Payment | null;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateOrderPayload {
  deliveryType: "DELIVERY" | "PICKUP";
  paymentMethod: "COD" | "STRIPE";
  addressId?: string;
  notes?: string;
}

export interface OrderFilters {
  status?: string;
  page?: number;
  limit?: number;
  search?: string;
}
