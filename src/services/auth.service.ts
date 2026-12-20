import { API_ENDPOINTS } from "@/config/api";
import { apiClient } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import type {
  AuthUser,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
  UpdateProfilePayload,
} from "@/types/auth.types";

export const authService = {
  async login(payload: LoginPayload) {
    const result = await authClient.signIn.email({
      email: payload.email,
      password: payload.password,
      rememberMe: payload.rememberMe,
    });
    if (result.error) {
      throw new Error(result.error.message || "Invalid email or password");
    }
    return result.data;
  },

  async register(payload: RegisterPayload) {
    // Pass role and phone alongside standard Better Auth fields
    const body = {
      name: payload.name,
      email: payload.email,
      password: payload.password,
      role: payload.role ?? "customer",
      ...(payload.phone ? { phone: payload.phone } : {}),
    } as Parameters<typeof authClient.signUp.email>[0];

    const result = await authClient.signUp.email(body);
    if (result.error) {
      throw new Error(result.error.message || "Registration failed");
    }
    return result.data;
  },

  async logout() {
    const result = await authClient.signOut();
    if (result.error) {
      throw new Error(result.error.message || "Failed to log out");
    }
    return result.data;
  },

  async requestPasswordReset(payload: ForgotPasswordPayload) {
    const client = authClient as unknown as {
      requestPasswordReset?: (opts: {
        email: string;
        redirectTo?: string;
      }) => Promise<{ data?: unknown; error?: { message?: string } | null }>;
      forgetPassword?: (opts: {
        email: string;
        redirectTo?: string;
      }) => Promise<{ data?: unknown; error?: { message?: string } | null }>;
    };

    const fn = client.requestPasswordReset ?? client.forgetPassword;
    if (!fn) {
      throw new Error("Password reset is not available on this auth client");
    }
    const result = await fn({
      email: payload.email,
      redirectTo: payload.redirectTo,
    });
    if (result?.error) {
      throw new Error(result.error.message || "Failed to send reset email");
    }
    return result?.data;
  },

  async resetPassword(payload: ResetPasswordPayload) {
    const result = await authClient.resetPassword({
      newPassword: payload.newPassword,
      token: payload.token,
    });
    if (result.error) {
      throw new Error(result.error.message || "Failed to reset password");
    }
    return result.data;
  },

  getProfile() {
    return apiClient.get<AuthUser>(API_ENDPOINTS.AUTH.PROFILE);
  },

  updateProfile(payload: UpdateProfilePayload) {
    return apiClient.patch<AuthUser>(API_ENDPOINTS.AUTH.PROFILE, payload);
  },
};
