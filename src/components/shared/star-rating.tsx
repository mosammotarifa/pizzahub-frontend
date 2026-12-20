"use client";

import React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function StarRating({
  value,
  onChange,
  size = "md",
  className,
}: StarRatingProps) {
  const sizes = {
    sm: "h-3.5 w-3.5",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  };

  return (
    <div className={cn("inline-flex items-center gap-1", className)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        if (!onChange) {
          return (
            <Star
              key={star}
              className={cn(
                sizes[size],
                filled
                  ? "fill-amber-400 text-amber-400"
                  : "fill-stone-100 text-stone-300",
              )}
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`Rate ${star} out of 5`}
            className="cursor-pointer transition-transform hover:scale-110"
          >
            <Star
              className={cn(
                sizes[size],
                filled
                  ? "fill-amber-400 text-amber-400"
                  : "fill-stone-100 text-stone-300",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
