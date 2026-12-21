"use client";

import { useCallback, useState } from "react";
import { getFriendlyErrorMessage } from "@/lib/utils";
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
        toast.success("Profile saved", "Your account details have been updated.");
        return updated;
      } catch (err) {
        toast.error(
          "Couldn't save profile",
          getFriendlyErrorMessage(err, "Please check your details and try again."),
        );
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
