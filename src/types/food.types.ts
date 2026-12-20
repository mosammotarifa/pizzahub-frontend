export interface Food {
  id: string;
  restaurantId: string;
  menuCategoryId?: string | null;
  categoryId?: string | null;
  name: string;
  description?: string | null;
  price: number;
  discountPrice?: number | null;
  image?: string | null;
  isAvailable: boolean;
  isDeleted?: boolean;
  deletedAt?: string | null;
  isActive?: boolean;
  preparationTime?: string | null;
  ingredients?: string | null;
  restaurant?: {
    id: string;
    name: string;
    isOpen?: boolean;
    city?: string | null;
  } | null;
  menuCategory?: {
    id: string;
    name: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface FoodFilters {
  search?: string;
  searchTerm?: string;
  restaurantId?: string;
  menuCategoryId?: string;
  isAvailable?: boolean | string;
  page?: number;
  limit?: number;
}

export interface CreateFoodPayload {
  name: string;
  description?: string;
  price: number;
  discountPrice?: number;
  image?: string;
  menuCategoryId?: string;
  isAvailable?: boolean;
  preparationTime?: string;
}

export type UpdateFoodPayload = Partial<CreateFoodPayload>;
