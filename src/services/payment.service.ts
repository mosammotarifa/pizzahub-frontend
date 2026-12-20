import { API_ENDPOINTS } from "@/config/api";
import { apiClient, apiRequestWithMeta, extractList } from "@/lib/api-client";
import { buildQueryString } from "@/lib/utils";
import type {
  Payment,
  StripeSessionResponse,
  StripeVerifyResponse,
} from "@/types/payment.types";

export const paymentService = {
  createStripeCheckoutSession(orderId: string) {
    return apiClient.post<StripeSessionResponse>(
      API_ENDPOINTS.PAYMENTS.STRIPE_CREATE_SESSION,
      { orderId },
    );
  },

  verifyStripeSession(sessionId: string) {
    return apiClient.get<StripeVerifyResponse>(
      API_ENDPOINTS.PAYMENTS.STRIPE_VERIFY_SESSION(sessionId),
    );
  },

  async getMyPayments() {
    const res = await apiClient.get<unknown>(API_ENDPOINTS.PAYMENTS.MY);
    return extractList<Payment>(res);
  },

  getByOrderId(orderId: string) {
    return apiClient.get<Payment>(API_ENDPOINTS.PAYMENTS.BY_ORDER(orderId));
  },

  getAllForAdmin(filters?: { status?: string; method?: string; page?: number; limit?: number }) {
    const qs = buildQueryString(
      filters as Record<string, string | number | boolean | undefined>,
    );
    return apiRequestWithMeta<Payment[]>(
      `${API_ENDPOINTS.PAYMENTS.ADMIN_ALL}${qs}`,
    );
  },

  refundForAdmin(orderId: string, reason?: string) {
    return apiClient.post<Payment>(
      API_ENDPOINTS.PAYMENTS.ADMIN_REFUND(orderId),
      reason ? { reason } : {},
    );
  },
};
