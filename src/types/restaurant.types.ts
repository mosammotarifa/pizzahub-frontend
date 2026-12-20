export type RestaurantApprovalStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED"
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export interface RestaurantAddress {
  street?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
}

export interface RestaurantContact {
  phone?: string | null;
  email?: string | null;
}

export interface Restaurant {
  id: string;
  ownerId?: string;
  name: string;
  slug?: string;
  description?: string | null;
  image?: string | null;
  coverImage?: string | null;
  logo?: string | null;
  phone?: string | null;
  email?: string | null;
  contact?: RestaurantContact | null;
  address?: string | RestaurantAddress | null;
  city?: string | null;
  categoryId?: string | null;
  category?: {
    id: string;
    name: string;
  } | null;
  isOpen: boolean;
  approvalStatus: RestaurantApprovalStatus;
  averageRating?: number | null;
  rating?: number | null;
  totalReviews?: number | null;
  reviewCount?: number | null;
  deliveryFee?: number | null;
  minOrderAmount?: number | null;
  estimatedDeliveryTime?: string | null;
  createdAt?: string;
  updatedAt?: string;
  owner?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface RestaurantFilters {
  search?: string;
  searchTerm?: string;
  categoryId?: string;
  city?: string;
  isOpen?: boolean | string;
  approvalStatus?: string;
  page?: number;
  limit?: number;
}

export interface CreateRestaurantPayload {
  name: string;
  description?: string;
  phone?: string;
  email?: string;
  address: string;
  city: string;
  categoryId?: string;
  image?: string;
  coverImage?: string;
  deliveryFee?: number;
  minOrderAmount?: number;
  estimatedDeliveryTime?: string;
}

export type UpdateRestaurantPayload = Partial<CreateRestaurantPayload>;
