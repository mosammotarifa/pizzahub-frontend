"use client";

import { useCallback, useState } from "react";
import { authService } from "@/services/auth.service";
import type { UpdateProfilePayload } from "@/types/auth.types";
import { useAuth } from "./use-auth";
import { useToast } from "./use-toast";

export function useProfile() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [isUpdating, setIsUpdating] = useState(false);

  const updateProfile = useCallback(
    async (payload: UpdateProfilePayload) => {
      setIsUpdating(true);
      try {
        const updated = await authService.updateProfile(payload);
        await refreshUser();
        toast.success("Profile updated", "Your account details have been saved.");
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update profile";
        toast.error("Update failed", message);
        throw err;
      } finally {
        setIsUpdating(false);
      }
    },
    [refreshUser, toast],
  );

  return {
    profile: user,
    isUpdating,
    updateProfile,
    refreshProfile: refreshUser,
  };
}
