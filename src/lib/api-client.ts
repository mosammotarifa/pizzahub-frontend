import { API_BASE_URL } from "@/config/api";

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

export interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data: T;
  meta?: ApiMeta;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  unwrap?: boolean;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function formatErrorItem(item: unknown): string | null {
  if (!item || typeof item !== "object") return null;
  const obj = item as Record<string, unknown>;
  const path = Array.isArray(obj.path)
    ? obj.path.join(".")
    : typeof obj.path === "string"
      ? obj.path
      : typeof obj.field === "string"
        ? obj.field
        : "";
  const msg = typeof obj.message === "string" ? obj.message : "";
  if (!msg) return null;
  return path ? `${path}: ${msg}` : msg;
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload === "string" && payload.trim()) return payload;
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const listCandidate =
      (Array.isArray(record.errorSources) && record.errorSources) ||
      (Array.isArray(record.errors) && record.errors) ||
      (Array.isArray(record.issues) && record.issues) ||
      null;

    const detailed = listCandidate
      ? listCandidate
          .map(formatErrorItem)
          .filter((v): v is string => Boolean(v))
          .join("; ")
      : "";

    if (typeof record.message === "string" && record.message.trim()) {
      return detailed ? `${record.message} (${detailed})` : record.message;
    }
    if (typeof record.error === "string" && record.error.trim()) {
      return detailed ? `${record.error} (${detailed})` : record.error;
    }
    if (detailed) return detailed;
  }
  return fallback;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, headers, unwrap = true, ...rest } = options;

  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const mergedHeaders: HeadersInit = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(headers ?? {}),
  };

  const response = await fetch(url, {
    credentials: "include",
    headers: mergedHeaders,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? (body as FormData)
          : JSON.stringify(body),
    ...rest,
  });

  const payload = await parseResponseBody(response);

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(payload, `Request failed (${response.status})`),
      response.status,
      payload,
    );
  }

  if (
    unwrap &&
    payload &&
    typeof payload === "object" &&
    "data" in (payload as Record<string, unknown>) &&
    "success" in (payload as Record<string, unknown>)
  ) {
    return (payload as ApiEnvelope<T>).data;
  }

  return payload as T;
}

export async function apiRequestWithMeta<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<{ data: T; meta?: ApiMeta; message?: string }> {
  const payload = await apiRequest<ApiEnvelope<T> | T>(endpoint, {
    ...options,
    unwrap: false,
  });

  if (
    payload &&
    typeof payload === "object" &&
    "data" in (payload as Record<string, unknown>)
  ) {
    const env = payload as ApiEnvelope<T>;
    return {
      data: env.data,
      meta: env.meta,
      message: env.message,
    };
  }

  return { data: payload as T };
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: "GET" }),
  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: "POST", body }),
  patch: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: "PATCH", body }),
  put: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: "PUT", body }),
  delete: <T>(endpoint: string, options?: RequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: "DELETE" }),
};
