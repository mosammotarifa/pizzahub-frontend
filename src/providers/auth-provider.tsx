"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { UserRole } from "@/config/auth";
import { useSession } from "@/lib/auth-client";
import { authService } from "@/services/auth.service";
import type { AuthUser } from "@/types/auth.types";

interface AuthContextValue {
  user: AuthUser | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeRole(value: unknown): UserRole {
  const str = String(value ?? "customer").toLowerCase();
  if (str === "admin" || str === "restaurant" || str === "customer") {
    return str;
  }
  return "customer";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending, refetch } = useSession();
  const [profileUser, setProfileUser] = useState<AuthUser | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const sessionUser = session?.user as Record<string, unknown> | undefined;
  const sessionUserId = sessionUser?.id ? String(sessionUser.id) : null;

  const fetchProfile = useCallback(async () => {
    if (!sessionUser) return;
    setProfileLoading(true);
    try {
      const profile = await authService.getProfile();
      setProfileUser({
        ...profile,
        role: normalizeRole(profile.role ?? sessionUser.role),
      });
    } catch {
      setProfileUser({
        id: String(sessionUser.id ?? ""),
        name: String(sessionUser.name ?? ""),
        email: String(sessionUser.email ?? ""),
        emailVerified: Boolean(sessionUser.emailVerified),
        image: (sessionUser.image as string | null | undefined) ?? null,
        phone: (sessionUser.phone as string | null | undefined) ?? null,
        role: normalizeRole(sessionUser.role),
      });
    } finally {
      setProfileLoading(false);
    }
  }, [sessionUser]);

  useEffect(() => {
    if (isPending || !sessionUser) return;
    let active = true;
    authService
      .getProfile()
      .then((profile) => {
        if (!active) return;
        setProfileUser({
          ...profile,
          role: normalizeRole(profile.role ?? sessionUser.role),
        });
      })
      .catch(() => {
        // Session user fallback is derived below
      });
    return () => {
      active = false;
    };
  }, [isPending, sessionUser]);

  const refreshUser = useCallback(async () => {
    await refetch();
    await fetchProfile();
  }, [refetch, fetchProfile]);

  const logout = useCallback(async () => {
    await authService.logout();
    setProfileUser(null);
    await refetch();
  }, [refetch]);

  const resolvedProfile =
    sessionUserId && profileUser?.id === sessionUserId ? profileUser : null;

  const user =
    resolvedProfile ??
    (sessionUser
      ? {
          id: String(sessionUser.id ?? ""),
          name: String(sessionUser.name ?? ""),
          email: String(sessionUser.email ?? ""),
          emailVerified: Boolean(sessionUser.emailVerified),
          image: (sessionUser.image as string | null | undefined) ?? null,
          phone: (sessionUser.phone as string | null | undefined) ?? null,
          role: normalizeRole(sessionUser.role),
        }
      : null);

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user ? user.role : null,
        isAuthenticated: Boolean(user),
        isLoading: isPending || (Boolean(sessionUser) && profileLoading),
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }
  return ctx;
}
