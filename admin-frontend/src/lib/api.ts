import type {
  Analytics,
  AuthResponse,
  Category,
  ContentBlock,
  Customer,
  InventoryItem,
  MediaItem,
  Order,
  Product,
  Promotion,
  ReturnRequest,
  Staff,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

async function request<T>(path: string, options: { method?: string; body?: unknown; token?: string | null } = {}) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    let message = "Request failed";
    try {
      const data = await res.json();
      message = data.message || message;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) =>
    request<AuthResponse>("/api/auth/login", { method: "POST", body: { email, password } }),
  products: (token: string) => request<Product[]>("/api/admin/products", { token }),
  product: (token: string, id: number) => request<Product>(`/api/admin/products/${id}`, { token }),
  createProduct: (token: string, body: unknown) =>
    request<Product>("/api/admin/products", { method: "POST", token, body }),
  updateProduct: (token: string, id: number, body: unknown) =>
    request<Product>(`/api/admin/products/${id}`, { method: "PUT", token, body }),
  deleteProduct: (token: string, id: number) =>
    request<void>(`/api/admin/products/${id}`, { method: "DELETE", token }),
  categories: (token: string) => request<Category[]>("/api/admin/categories", { token }),
  createCategory: (token: string, body: unknown) =>
    request<Category>("/api/admin/categories", { method: "POST", token, body }),
  updateCategory: (token: string, id: number, body: unknown) =>
    request<Category>(`/api/admin/categories/${id}`, { method: "PUT", token, body }),
  deleteCategory: (token: string, id: number) =>
    request<void>(`/api/admin/categories/${id}`, { method: "DELETE", token }),
  orders: (token: string) => request<Order[]>("/api/admin/orders", { token }),
  updateOrderStatus: (token: string, id: number, status: string) =>
    request<Order>(`/api/admin/orders/${id}`, { method: "PATCH", token, body: { status } }),
  analytics: (token: string) => request<Analytics>("/api/admin/analytics", { token }),
  customers: (token: string) => request<Customer[]>("/api/admin/customers", { token }),
  updateCustomer: (token: string, id: number, body: { enabled: boolean }) =>
    request<Customer>(`/api/admin/customers/${id}`, { method: "PATCH", token, body }),
  staff: (token: string) => request<Staff[]>("/api/admin/staff", { token }),
  createStaff: (token: string, body: unknown) => request<Staff>("/api/admin/staff", { method: "POST", token, body }),
  updateStaff: (token: string, id: number, body: unknown) =>
    request<Staff>(`/api/admin/staff/${id}`, { method: "PATCH", token, body }),
  inventory: (token: string) => request<InventoryItem[]>("/api/admin/inventory", { token }),
  updateStock: (token: string, variantId: number, stock: number) =>
    request<InventoryItem>(`/api/admin/inventory/${variantId}`, { method: "PATCH", token, body: { stock } }),
  promotions: (token: string) => request<Promotion[]>("/api/admin/promotions", { token }),
  createPromotion: (token: string, body: unknown) =>
    request<Promotion>("/api/admin/promotions", { method: "POST", token, body }),
  updatePromotion: (token: string, id: number, body: unknown) =>
    request<Promotion>(`/api/admin/promotions/${id}`, { method: "PUT", token, body }),
  deletePromotion: (token: string, id: number) =>
    request<void>(`/api/admin/promotions/${id}`, { method: "DELETE", token }),
  content: (token: string) => request<ContentBlock[]>("/api/admin/content", { token }),
  createContent: (token: string, body: unknown) =>
    request<ContentBlock>("/api/admin/content", { method: "POST", token, body }),
  updateContent: (token: string, id: number, body: unknown) =>
    request<ContentBlock>(`/api/admin/content/${id}`, { method: "PUT", token, body }),
  deleteContent: (token: string, id: number) =>
    request<void>(`/api/admin/content/${id}`, { method: "DELETE", token }),
  returns: (token: string) => request<ReturnRequest[]>("/api/admin/returns", { token }),
  createReturn: (token: string, body: { orderId: number; reason: string }) =>
    request<ReturnRequest>("/api/admin/returns", { method: "POST", token, body }),
  updateReturn: (token: string, id: number, status: string) =>
    request<ReturnRequest>(`/api/admin/returns/${id}`, { method: "PATCH", token, body: { status } }),
  media: (token: string) => request<MediaItem[]>("/api/admin/media", { token }),
  settings: (token: string) => request<Record<string, string>>("/api/admin/settings", { token }),
  saveSettings: (token: string, body: Record<string, string>) =>
    request<Record<string, string>>("/api/admin/settings", { method: "PUT", token, body }),
};
