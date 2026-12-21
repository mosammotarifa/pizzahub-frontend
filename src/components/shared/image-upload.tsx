"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getFriendlyErrorMessage } from "@/lib/utils";
import { uploadService } from "@/services/upload.service";
import type { UploadContext } from "@/types/upload.types";
import { Button } from "@/components/ui/button";

interface ImageUploadProps {
  context: UploadContext;
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  helperText?: string;
  aspect?: "square" | "banner";
}

export function ImageUpload({
  context,
  value,
  onChange,
  label = "Image",
  helperText = "Upload an image directly to Cloudinary (PNG, JPG, WebP up to 5MB).",
  aspect = "square",
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const toast = useToast();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Unsupported file type", "Please choose a PNG, JPG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image is too large", "Please select an image smaller than 5 MB.");
      return;
    }

    setIsUploading(true);
    try {
      const url = await uploadService.uploadImage(file, context);
      onChange(url);
      toast.success("Photo uploaded", "Your image is ready to save.");
    } catch (err) {
      toast.error(
        "Couldn't upload photo",
        getFriendlyErrorMessage(err, "Please try another image or paste an image URL below."),
      );
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-stone-800">
          {label}
        </label>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div
          className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-stone-300 bg-stone-50 ${
            aspect === "banner" ? "h-28 w-48" : "h-24 w-24"
          }`}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlus className="h-6 w-6 text-stone-400" />
          )}
          {isUploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80">
              <Loader2 className="h-5 w-5 animate-spin text-red-600" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={isUploading}
              onClick={() => inputRef.current?.click()}
            >
              {value ? "Change Image" : "Upload Image"}
            </Button>
            {value && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onChange("")}
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </Button>
            )}
          </div>
          {helperText && (
            <p className="text-xs text-stone-500">{helperText}</p>
          )}
          <input
            type="url"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste an image URL (https://...)"
            className="h-8 w-full max-w-xs rounded-lg border border-stone-200 bg-white px-2.5 text-xs text-stone-700 placeholder:text-stone-400 focus:border-red-500 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
