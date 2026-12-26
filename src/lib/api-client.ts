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

function humanizeFieldName(field: string): string {
  if (!field) return "";
  const cleaned = field.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[._-]+/g, " ");
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function humanizeValidationText(msg: string): string {
  if (/expected .*, received undefined/i.test(msg)) {
    return "is required";
  }
  if (/unrecognized key/i.test(msg)) {
    return msg.replace(/unrecognized keys?/i, "Unsupported field");
  }
  return msg;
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
  const rawMsg = typeof obj.message === "string" ? obj.message : "";
  if (!rawMsg) return null;
  const msg = humanizeValidationText(rawMsg);
  const label = humanizeFieldName(path);
  return label ? `${label} ${msg.startsWith("is ") ? msg : `— ${msg}`}` : msg;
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
          .join(" • ")
      : "";

    if (typeof record.message === "string" && record.message.trim()) {
      return detailed ? `${record.message}: ${detailed}` : record.message;
    }
    if (typeof record.error === "string" && record.error.trim()) {
      return detailed ? `${record.error}: ${detailed}` : record.error;
    }
    if (detailed) return detailed;
  }
  return fallback;
}

function normalizeIds<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeIds(item)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const next: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(obj)) {
      next[key] = normalizeIds(val);
    }
    if (next.id === undefined && next._id !== undefined && next._id !== null) {
      next.id = String(next._id);
    }
    return next as T;
  }
  return value;
}

/**
 * Normalizes array payloads returned in various REST envelope shapes:
 * - `[...]`
 * - `{ items: [...] }`, `{ data: [...] }`, `{ categories: [...] }`, `{ result: [...] }`, etc.
 */
export function extractList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return normalizeIds(payload) as T[];
  if (!payload || typeof payload !== "object") return [];

  const record = payload as Record<string, unknown>;
  const knownKeys = [
    "data",
    "items",
    "results",
    "result",
    "records",
    "categories",
    "menuCategories",
    "restaurants",
    "foods",
    "orders",
    "payments",
    "reviews",
    "addresses",
    "favorites",
  ];

  for (const key of knownKeys) {
    const val = record[key];
    if (Array.isArray(val)) return normalizeIds(val) as T[];
  }

  // Handle nested envelope like { data: { items: [...] } }
  if (record.data && typeof record.data === "object") {
    return extractList<T>(record.data);
  }

  // Fallback: first array property on the object
  for (const val of Object.values(record)) {
    if (Array.isArray(val)) return normalizeIds(val) as T[];
  }

  return [];
}

function extractMeta(payload: unknown): ApiMeta | undefined {
  if (!payload || typeof payload !== "object") return undefined;
  const record = payload as Record<string, unknown>;
  const candidate =
    (record.meta as ApiMeta | undefined) ||
    (record.pagination as ApiMeta | undefined) ||
    (record.data && typeof record.data === "object"
      ? ((record.data as Record<string, unknown>).meta as ApiMeta | undefined) ||
        ((record.data as Record<string, unknown>).pagination as
          | ApiMeta
          | undefined)
      : undefined);
  return candidate;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, headers, unwrap = true, cache = "no-store", ...rest } = options;

  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const hasBody = body !== undefined;
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const mergedHeaders: HeadersInit = {
    ...(hasBody && !isFormData ? { "Content-Type": "application/json" } : {}),
    ...(headers ?? {}),
  };

  const response = await fetch(url, {
    credentials: "include",
    cache,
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
    !Array.isArray(payload) &&
    "data" in (payload as Record<string, unknown>)
  ) {
    return normalizeIds((payload as ApiEnvelope<T>).data);
  }

  return normalizeIds(payload as T);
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
    !Array.isArray(payload) &&
    "data" in (payload as Record<string, unknown>)
  ) {
    const env = payload as ApiEnvelope<T>;
    const rawData = env.data;
    const resolvedData =
      Array.isArray(rawData) || !rawData || typeof rawData !== "object"
        ? normalizeIds(rawData)
        : extractList(rawData);
    return {
      data: resolvedData as T,
      meta: extractMeta(payload),
      message: env.message,
    };
  }

  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    return {
      data: extractList(payload) as unknown as T,
      meta: extractMeta(payload),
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
