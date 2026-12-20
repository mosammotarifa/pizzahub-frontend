export type UploadContext = "profiles" | "restaurants" | "foods" | "categories";

export interface UploadSignatureResponse {
  signature: string;
  timestamp: number;
  cloudName?: string;
  cloud_name?: string;
  apiKey?: string;
  api_key?: string;
  folder?: string;
  publicId?: string;
  public_id?: string;
  uploadPreset?: string;
  upload_preset?: string;
  uploadUrl?: string;
  upload_url?: string;
}
