export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatCurrency(amount: number | string | undefined | null): string {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(num);
}

export function formatDate(date: string | Date | undefined | null): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

export function formatShortDate(date: string | Date | undefined | null): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

export function normalizeEnum(value?: string | null): string {
  return (value || "").trim().toUpperCase().replace(/\s+/g, "_");
}

export function titleCaseEnum(value?: string | null): string {
  if (!value) return "—";
  return value
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function buildQueryString(
  params?: Record<string, string | number | boolean | undefined | null>,
): string {
  if (!params) return "";
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      search.set(key, String(val));
    }
  });
  const str = search.toString();
  return str ? `?${str}` : "";
}

export function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

type RestaurantLike = {
  city?: string | null;
  phone?: string | null;
  email?: string | null;
  address?:
    | string
    | {
        street?: string | null;
        city?: string | null;
        state?: string | null;
        postalCode?: string | null;
        country?: string | null;
      }
    | null;
  contact?: {
    phone?: string | null;
    email?: string | null;
  } | null;
};

export function getRestaurantAddressParts(r?: RestaurantLike | null) {
  if (!r) {
    return { street: "", city: "", state: "", postalCode: "", country: "" };
  }
  if (r.address && typeof r.address === "object") {
    return {
      street: r.address.street || "",
      city: r.address.city || r.city || "",
      state: r.address.state || "",
      postalCode: r.address.postalCode || "",
      country: r.address.country || "",
    };
  }
  return {
    street: typeof r.address === "string" ? r.address : "",
    city: r.city || "",
    state: "",
    postalCode: "",
    country: "",
  };
}

export function formatRestaurantAddress(r?: RestaurantLike | null): string {
  const parts = getRestaurantAddressParts(r);
  return [parts.street, parts.city, parts.state, parts.postalCode, parts.country]
    .filter(Boolean)
    .join(", ");
}

export function getRestaurantCity(r?: RestaurantLike | null): string {
  return getRestaurantAddressParts(r).city;
}

export function getRestaurantPhone(r?: RestaurantLike | null): string {
  if (!r) return "";
  return r.contact?.phone || r.phone || "";
}

export function getRestaurantEmail(r?: RestaurantLike | null): string {
  if (!r) return "";
  return r.contact?.email || r.email || "";
}
