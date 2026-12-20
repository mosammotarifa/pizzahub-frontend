import { API_ENDPOINTS } from "@/config/api";
import { apiClient } from "@/lib/api-client";
import type {
  UploadContext,
  UploadSignatureResponse,
} from "@/types/upload.types";

export const uploadService = {
  getSignature(folder: UploadContext) {
    return apiClient.post<UploadSignatureResponse>(
      API_ENDPOINTS.UPLOADS.SIGNATURE,
      { folder },
    );
  },

  async uploadImage(file: File, context: UploadContext): Promise<string> {
    const sig = await uploadService.getSignature(context);
    const cloudName = sig.cloudName || sig.cloud_name;
    const apiKey = sig.apiKey || sig.api_key;
    const uploadUrl = sig.uploadUrl || sig.upload_url;

    const endpoint =
      uploadUrl ||
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

    if (!uploadUrl && !cloudName) {
      throw new Error("Upload signature missing Cloudinary cloudName");
    }
    if (!apiKey) {
      throw new Error("Upload signature missing Cloudinary apiKey");
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(sig.timestamp));
    formData.append("signature", sig.signature);
    if (sig.folder) {
      formData.append("folder", sig.folder);
    }
    const publicId = sig.publicId || sig.public_id;
    if (publicId) {
      formData.append("public_id", publicId);
    }
    const uploadPreset = sig.uploadPreset || sig.upload_preset;
    if (uploadPreset) {
      formData.append("upload_preset", uploadPreset);
    }

    const res = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(
        errData?.error?.message || "Failed to upload image to Cloudinary",
      );
    }

    const data = (await res.json()) as {
      secure_url?: string;
      url?: string;
    };

    const url = data.secure_url || data.url;
    if (!url) {
      throw new Error("Cloudinary did not return an image URL");
    }
    return url;
  },
};
