export type UserRole = "customer" | "restaurant" | "admin";

export const AUTH_ROUTES = {
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
} as const;

export const ROLE_DEFAULT_REDIRECT: Record<UserRole, string> = {
  customer: "/",
  restaurant: "/restaurant/dashboard",
  admin: "/admin/dashboard",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  restaurant: "Restaurant Owner",
  admin: "Administrator",
};
