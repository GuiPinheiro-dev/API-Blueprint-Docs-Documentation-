const BASE = "/api/v1";

export interface ProblemDetail {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  errors?: FieldError[];
}

export interface FieldError {
  field: string;
  message: string;
  value?: unknown;
}

export class ApiError extends Error {
  constructor(public problem: ProblemDetail) {
    super(problem.detail);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });

  if (!res.ok) {
    const problem: ProblemDetail = await res.json().catch(() => ({
      type: "about:blank",
      title: "Error",
      status: res.status,
      detail: res.statusText,
    }));
    throw new ApiError(problem);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Auth ─────────────────────────────────────────────────────────

export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  created_at: string;
}

export const auth = {
  register: (body: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  me: (token: string) =>
    request<User>("/auth/me", { headers: { Authorization: `Bearer ${token}` } }),
};

// ── Listings ──────────────────────────────────────────────────────

export type Condition = "new" | "used" | "certified";

export interface Listing {
  id: string;
  user_id: string;
  title: string;
  make: string;
  model: string;
  year: number;
  mileage_km: number;
  price: number;
  currency: string;
  condition: Condition;
  description: string;
  location: string;
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface PaginationMeta {
  page: number;
  per_page: number;
  total_items: number;
  total_pages: number;
}

export interface ListingPage {
  data: Listing[];
  meta: PaginationMeta;
}

export interface ListingFilter {
  make?: string;
  model?: string;
  year_min?: number;
  year_max?: number;
  price_min?: number;
  price_max?: number;
  condition?: Condition;
  location?: string;
  page?: number;
  per_page?: number;
}

export const listings = {
  list: (filter: ListingFilter = {}) => {
    const q = new URLSearchParams();
    Object.entries(filter).forEach(([k, v]) => v != null && q.set(k, String(v)));
    return request<ListingPage>(`/listings?${q}`);
  },

  get: (id: string) => request<Listing>(`/listings/${id}`),

  create: (token: string, body: Omit<Listing, "id" | "user_id" | "images" | "created_at" | "updated_at">) =>
    request<Listing>("/listings", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    }),

  update: (token: string, id: string, body: Partial<Pick<Listing, "title" | "price" | "mileage_km" | "condition" | "description" | "location">>) =>
    request<Listing>(`/listings/${id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    }),

  delete: (token: string, id: string) =>
    request<void>(`/listings/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }),
};

export function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(price);
}
