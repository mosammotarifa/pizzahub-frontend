export interface Review {
  id: string;
  userId?: string;
  customerId?: string;
  restaurantId: string;
  orderId?: string | null;
  rating: number;
  comment?: string | null;
  customer?: {
    id: string;
    name: string;
    image?: string | null;
  } | null;
  user?: {
    id: string;
    name: string;
    image?: string | null;
  } | null;
  restaurant?: {
    id: string;
    name: string;
    image?: string | null;
  } | null;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateReviewPayload {
  restaurantId: string;
  orderId?: string;
  rating: number;
  comment?: string;
}

export interface UpdateReviewPayload {
  rating?: number;
  comment?: string;
}
