import type { UserRole } from "@/config/auth";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
  image?: string | null;
  phone?: string | null;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthSession {
  user: AuthUser;
  session: {
    id: string;
    token?: string;
    expiresAt: string;
    userId: string;
  };
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: "customer" | "restaurant";
  phone?: string;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  image?: string;
}

export interface ForgotPasswordPayload {
  email: string;
  redirectTo?: string;
}

export interface ResetPasswordPayload {
  newPassword: string;
  token: string;
}
