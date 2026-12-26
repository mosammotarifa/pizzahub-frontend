export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
)
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api(?:\/v1)?$/i, "");

export const API_V1_PREFIX = "/api/v1";

export const API_ENDPOINTS = {
  AUTH: {
    BASE: `${API_BASE_URL}/api/auth`,
    PROFILE: `${API_V1_PREFIX}/auth/profile`,
  },
  UPLOADS: {
    SIGNATURE: `${API_V1_PREFIX}/uploads/signature`,
  },
  RESTAURANTS: {
    BASE: `${API_V1_PREFIX}/restaurants`,
    MY: `${API_V1_PREFIX}/restaurants/my-restaurant`,
    MY_STATUS: `${API_V1_PREFIX}/restaurants/my-restaurant/status`,
    ADMIN_ALL: `${API_V1_PREFIX}/restaurants/admin/all`,
    ADMIN_BY_ID: (id: string) => `${API_V1_PREFIX}/restaurants/admin/${id}`,
    ADMIN_APPROVAL: (id: string) =>
      `${API_V1_PREFIX}/restaurants/admin/${id}/approval`,
    BY_ID: (id: string) => `${API_V1_PREFIX}/restaurants/${id}`,
  },
  CATEGORIES: {
    BASE: `${API_V1_PREFIX}/categories`,
    BY_ID: (id: string) => `${API_V1_PREFIX}/categories/${id}`,
    STATUS: (id: string) => `${API_V1_PREFIX}/categories/${id}/status`,
    PERMANENT: (id: string) => `${API_V1_PREFIX}/categories/${id}/permanent`,
  },
  MENU_CATEGORIES: {
    BASE: `${API_V1_PREFIX}/menu-categories`,
    MY: `${API_V1_PREFIX}/menu-categories/my`,
    BY_RESTAURANT: (restaurantId: string) =>
      `${API_V1_PREFIX}/menu-categories/restaurant/${restaurantId}`,
    BY_ID: (id: string) => `${API_V1_PREFIX}/menu-categories/${id}`,
    STATUS: (id: string) => `${API_V1_PREFIX}/menu-categories/${id}/status`,
    PERMANENT: (id: string) =>
      `${API_V1_PREFIX}/menu-categories/${id}/permanent`,
  },
  FOODS: {
    BASE: `${API_V1_PREFIX}/foods`,
    MY: `${API_V1_PREFIX}/foods/my`,
    MY_DELETED: `${API_V1_PREFIX}/foods/my/deleted`,
    BY_RESTAURANT: (restaurantId: string) =>
      `${API_V1_PREFIX}/foods/restaurant/${restaurantId}`,
    BY_MENU_CATEGORY: (menuCategoryId: string) =>
      `${API_V1_PREFIX}/foods/menu-category/${menuCategoryId}`,
    ADMIN_ALL: `${API_V1_PREFIX}/foods/admin/all`,
    ADMIN_BY_ID: (id: string) => `${API_V1_PREFIX}/foods/admin/${id}`,
    ADMIN_STATUS: (id: string) => `${API_V1_PREFIX}/foods/admin/${id}/status`,
    ADMIN_RESTORE: (id: string) => `${API_V1_PREFIX}/foods/admin/${id}/restore`,
    ADMIN_PERMANENT: (id: string) =>
      `${API_V1_PREFIX}/foods/admin/${id}/permanent`,
    BY_ID: (id: string) => `${API_V1_PREFIX}/foods/${id}`,
    AVAILABILITY: (id: string) => `${API_V1_PREFIX}/foods/${id}/availability`,
    RESTORE: (id: string) => `${API_V1_PREFIX}/foods/${id}/restore`,
    PERMANENT: (id: string) => `${API_V1_PREFIX}/foods/${id}/permanent`,
  },
  ADDRESSES: {
    BASE: `${API_V1_PREFIX}/addresses`,
    MY: `${API_V1_PREFIX}/addresses/my`,
    MY_DELETED: `${API_V1_PREFIX}/addresses/my/deleted`,
    ADMIN_ALL: `${API_V1_PREFIX}/addresses/admin/all`,
    ADMIN_BY_ID: (id: string) => `${API_V1_PREFIX}/addresses/admin/${id}`,
    ADMIN_RESTORE: (id: string) =>
      `${API_V1_PREFIX}/addresses/admin/${id}/restore`,
    ADMIN_PERMANENT: (id: string) =>
      `${API_V1_PREFIX}/addresses/admin/${id}/permanent`,
    BY_ID: (id: string) => `${API_V1_PREFIX}/addresses/${id}`,
    DEFAULT: (id: string) => `${API_V1_PREFIX}/addresses/${id}/default`,
    RESTORE: (id: string) => `${API_V1_PREFIX}/addresses/${id}/restore`,
    PERMANENT: (id: string) => `${API_V1_PREFIX}/addresses/${id}/permanent`,
  },
  FAVORITES: {
    BASE: `${API_V1_PREFIX}/favorites`,
    MY: `${API_V1_PREFIX}/favorites/my`,
    CHECK: (restaurantId: string) =>
      `${API_V1_PREFIX}/favorites/check/${restaurantId}`,
    BY_RESTAURANT: (restaurantId: string) =>
      `${API_V1_PREFIX}/favorites/${restaurantId}`,
  },
  CART: {
    BASE: `${API_V1_PREFIX}/cart`,
    MY: `${API_V1_PREFIX}/cart/my`,
    ITEM: (foodId: string) => `${API_V1_PREFIX}/cart/item/${foodId}`,
    CLEAR: `${API_V1_PREFIX}/cart/clear`,
    VALIDATE: `${API_V1_PREFIX}/cart/validate`,
  },
  ORDERS: {
    BASE: `${API_V1_PREFIX}/orders`,
    MY: `${API_V1_PREFIX}/orders/my`,
    RESTAURANT_MY: `${API_V1_PREFIX}/orders/restaurant/my`,
    RESTAURANT_BY_ID: (id: string) =>
      `${API_V1_PREFIX}/orders/restaurant/${id}`,
    RESTAURANT_STATUS: (id: string) =>
      `${API_V1_PREFIX}/orders/restaurant/${id}/status`,
    ADMIN_ALL: `${API_V1_PREFIX}/orders/admin/all`,
    ADMIN_BY_ID: (id: string) => `${API_V1_PREFIX}/orders/admin/${id}`,
    ADMIN_STATUS: (id: string) => `${API_V1_PREFIX}/orders/admin/${id}/status`,
    BY_ID: (id: string) => `${API_V1_PREFIX}/orders/${id}`,
    CANCEL: (id: string) => `${API_V1_PREFIX}/orders/${id}/cancel`,
  },
  PAYMENTS: {
    STRIPE_CREATE_SESSION: `${API_V1_PREFIX}/payments/stripe/create-checkout-session`,
    STRIPE_VERIFY_SESSION: (sessionId: string) =>
      `${API_V1_PREFIX}/payments/stripe/verify-session/${sessionId}`,
    MY: `${API_V1_PREFIX}/payments/my`,
    BY_ORDER: (orderId: string) => `${API_V1_PREFIX}/payments/order/${orderId}`,
    ADMIN_ALL: `${API_V1_PREFIX}/payments/admin/all`,
    ADMIN_REFUND: (orderId: string) =>
      `${API_V1_PREFIX}/payments/admin/${orderId}/refund`,
  },
  REVIEWS: {
    BASE: `${API_V1_PREFIX}/reviews`,
    MY: `${API_V1_PREFIX}/reviews/my`,
    BY_RESTAURANT: (restaurantId: string) =>
      `${API_V1_PREFIX}/reviews/restaurant/${restaurantId}`,
    ADMIN_ALL: `${API_V1_PREFIX}/reviews/admin/all`,
    ADMIN_BY_ID: (id: string) => `${API_V1_PREFIX}/reviews/admin/${id}`,
    BY_ID: (id: string) => `${API_V1_PREFIX}/reviews/${id}`,
  },
} as const;
