export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export const MEDIA_URL =
  process.env.NEXT_PUBLIC_MEDIA_URL || "http://localhost:8000";

const ACCESS_TOKEN_KEY = "nsn_access_token";
const REFRESH_TOKEN_KEY = "nsn_refresh_token";
const CART_SESSION_KEY = "nsn_cart_session";

export function formatPKR(amount: string | number | null | undefined): string {
  const num = Number(amount ?? 0);
  return `PKR ${Math.round(num).toLocaleString("en-PK")}`;
}

export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url) return "/images/womens-wear.png";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/uploads/")) return `${MEDIA_URL}${url}`;
  return url;
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAuthTokens(access: string, refresh: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_TOKEN_KEY, access);
  localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
}

export function clearAuthTokens(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function getOrCreateCartSession(): string {
  if (typeof window === "undefined") return "";
  let token = localStorage.getItem(CART_SESSION_KEY);
  if (!token) {
    token =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `nsn-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(CART_SESSION_KEY, token);
  }
  return token;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { auth?: boolean; includeCartSession?: boolean } = {}
): Promise<T> {
  const { auth = true, includeCartSession = true, headers, ...rest } = options;
  const reqHeaders = new Headers(headers);

  if (!(rest.body instanceof FormData) && !reqHeaders.has("Content-Type")) {
    reqHeaders.set("Content-Type", "application/json");
  }

  if (auth && typeof window !== "undefined") {
    const token = getAccessToken();
    if (token) {
      reqHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  if (includeCartSession && typeof window !== "undefined") {
    const session = getOrCreateCartSession();
    if (session) {
      reqHeaders.set("X-Cart-Session", session);
    }
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: reqHeaders,
    cache: "no-store",
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const detail =
      typeof data?.detail === "string"
        ? data.detail
        : Array.isArray(data?.detail)
          ? data.detail[0]?.msg || "Validation error"
          : `Request failed (${res.status})`;
    throw new ApiError(detail, res.status);
  }

  return data as T;
}
