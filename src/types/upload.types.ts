export type UploadContext = "profiles" | "restaurants" | "foods" | "categories";

export interface UploadSignatureResponse {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder?: string;
  uploadUrl?: string;
}
