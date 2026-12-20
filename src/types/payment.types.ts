export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED"
  | "CANCELLED"
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "cancelled";

export interface Payment {
  id: string;
  orderId: string;
  userId?: string;
  amount: number;
  currency?: string;
  method?: string;
  paymentMethod?: string;
  status: PaymentStatus;
  stripeSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  transactionId?: string | null;
  refundId?: string | null;
  paidAt?: string | null;
  refundedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  order?: {
    id: string;
    orderNumber?: string;
    totalAmount?: number;
    status?: string;
    restaurant?: {
      id: string;
      name: string;
    } | null;
    customer?: {
      id: string;
      name: string;
      email: string;
    } | null;
  } | null;
}

export interface StripeSessionResponse {
  sessionId?: string;
  url?: string;
  checkoutUrl?: string;
}

export interface StripeVerifyResponse {
  paid: boolean;
  status?: string;
  orderId?: string;
  payment?: Payment;
}
