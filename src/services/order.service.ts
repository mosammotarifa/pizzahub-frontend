import { API_ENDPOINTS } from "@/config/api";
import { apiClient, apiRequestWithMeta } from "@/lib/api-client";
import { buildQueryString } from "@/lib/utils";
import type {
  CreateOrderPayload,
  Order,
  OrderFilters,
} from "@/types/order.types";

export const orderService = {
  // Customer
  create(payload: CreateOrderPayload) {
    return apiClient.post<Order>(API_ENDPOINTS.ORDERS.BASE, payload);
  },

  getMyOrders(filters?: OrderFilters) {
    const qs = buildQueryString(
      filters as Record<string, string | number | boolean | undefined>,
    );
    return apiRequestWithMeta<Order[]>(`${API_ENDPOINTS.ORDERS.MY}${qs}`);
  },

  getById(id: string) {
    return apiClient.get<Order>(API_ENDPOINTS.ORDERS.BY_ID(id));
  },

  cancelMyOrder(id: string) {
    return apiClient.patch<Order>(API_ENDPOINTS.ORDERS.CANCEL(id));
  },

  // Restaurant
  getRestaurantOrders(filters?: OrderFilters) {
    const qs = buildQueryString(
      filters as Record<string, string | number | boolean | undefined>,
    );
    return apiRequestWithMeta<Order[]>(
      `${API_ENDPOINTS.ORDERS.RESTAURANT_MY}${qs}`,
    );
  },

  getRestaurantOrderById(id: string) {
    return apiClient.get<Order>(API_ENDPOINTS.ORDERS.RESTAURANT_BY_ID(id));
  },

  updateRestaurantOrderStatus(id: string, status: string) {
    return apiClient.patch<Order>(API_ENDPOINTS.ORDERS.RESTAURANT_STATUS(id), {
      status,
    });
  },

  // Admin
  getAllForAdmin(filters?: OrderFilters) {
    const qs = buildQueryString(
      filters as Record<string, string | number | boolean | undefined>,
    );
    return apiRequestWithMeta<Order[]>(
      `${API_ENDPOINTS.ORDERS.ADMIN_ALL}${qs}`,
    );
  },

  getByIdForAdmin(id: string) {
    return apiClient.get<Order>(API_ENDPOINTS.ORDERS.ADMIN_BY_ID(id));
  },

  updateOrderStatusForAdmin(id: string, status: string) {
    return apiClient.patch<Order>(API_ENDPOINTS.ORDERS.ADMIN_STATUS(id), {
      status,
    });
  },
};
