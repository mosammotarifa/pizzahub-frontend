import { API_ENDPOINTS } from "@/config/api";
import { apiClient } from "@/lib/api-client";
import type {
  UploadContext,
  UploadSignatureResponse,
} from "@/types/upload.types";

export const uploadService = {
  getSignature(context: UploadContext) {
    return apiClient.post<UploadSignatureResponse>(
      API_ENDPOINTS.UPLOADS.SIGNATURE,
      { context, folder: context },
    );
  },

  async uploadImage(file: File, context: UploadContext): Promise<string> {
    const sig = await uploadService.getSignature(context);
    const endpoint =
      sig.uploadUrl ||
      `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", sig.apiKey);
    formData.append("timestamp", String(sig.timestamp));
    formData.append("signature", sig.signature);
    if (sig.folder) {
      formData.append("folder", sig.folder);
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
