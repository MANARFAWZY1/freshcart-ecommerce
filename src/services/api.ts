import axios from "axios";
import type {
  Address,
  ApiList,
  AuthResponse,
  Brand,
  CartResponse,
  Category,
  CheckoutSession,
  Order,
  Product,
  Review,
  ShippingAddress,
  Subcategory,
  User,
  WishlistResponse,
} from "@/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://ecommerce.routemisr.com/api/v1";

export const TOKEN_KEY = "freshcart_token";
export const USER_KEY = "freshcart_user";

export const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.set("token", token);
    }
  }
  return config;
});

export function saveSession(token: string, user: User) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function readSession(): { token: string | null; user: User | null } {
  if (typeof window === "undefined") return { token: null, user: null };
  const token = window.localStorage.getItem(TOKEN_KEY);
  const rawUser = window.localStorage.getItem(USER_KEY);
  let user: User | null = null;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser) as User;
    } catch {
      user = null;
    }
  }
  return { token, user };
}

export function clearSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data as unknown;
    if (typeof payload === "string" && payload.trim()) return payload;
    if (payload && typeof payload === "object") {
      const body = payload as { message?: unknown; errors?: unknown; statusMsg?: unknown };
      const errors = body.errors;
      if (Array.isArray(errors) && errors.length > 0) {
        const messages = errors
          .map((item) => {
            if (item && typeof item === "object" && "msg" in item && typeof (item as { msg?: unknown }).msg === "string") {
              return (item as { msg: string }).msg;
            }
            return "";
          })
          .filter(Boolean);
        if (messages.length) return messages.join(", ");
      } else if (errors && typeof errors === "object" && "msg" in errors) {
        const msg = (errors as { msg?: unknown }).msg;
        if (typeof msg === "string" && msg.trim()) return msg;
      }
      if (typeof body.message === "string" && body.message.trim()) return body.message;
      if (typeof body.statusMsg === "string" && body.statusMsg !== "fail") return body.statusMsg;
    }
    if (error.code === "ERR_NETWORK") return "Can't reach the store API. Check your connection and try again.";
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/* ---------------------------------- auth --------------------------------- */

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}

export async function signUp(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/signup", payload);
  return data;
}

export async function signIn(payload: { email: string; password: string }): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/signin", payload);
  return data;
}

export async function verifyToken(token: string) {
  const { data } = await api.get<{ message: string; decoded: { id: string; name: string; role: string } }>(
    "/auth/verifyToken",
    { headers: { token } },
  );
  return data;
}

export async function getUserById(id: string, token?: string): Promise<User> {
  const { data } = await api.get<{ data: User }>(`/users/${id}`, token ? { headers: { token } } : undefined);
  return data.data;
}

export async function forgotPassword(email: string) {
  const { data } = await api.post<{ statusMsg: string; message: string }>("/auth/forgotPasswords", { email });
  return data;
}

export async function verifyResetCode(resetCode: string) {
  const { data } = await api.post<{ status: string }>("/auth/verifyResetCode", { resetCode });
  return data;
}

export async function resetPassword(payload: { email: string; newPassword: string }) {
  const { data } = await api.put<{ token?: string }>("/auth/resetPassword", payload);
  return data;
}

export async function changePassword(payload: {
  currentPassword: string;
  password: string;
  rePassword: string;
}): Promise<{ token: string; user?: User; message?: string }> {
  const { data } = await api.put<{ token: string; user?: User; message?: string }>(
    "/users/changeMyPassword",
    payload,
  );
  return data;
}

/* -------------------------------- catalog -------------------------------- */

export interface ProductQuery {
  page?: number;
  limit?: number;
  sort?: string;
  brand?: string;
  category?: string;
  keyword?: string;
  minPrice?: number;
  maxPrice?: number;
}

function productParams(query: ProductQuery): Record<string, string | number> {
  const params: Record<string, string | number> = {};
  if (query.page) params.page = query.page;
  if (query.limit) params.limit = query.limit;
  if (query.sort) params.sort = query.sort;
  if (query.brand) params.brand = query.brand;
  if (query.category) params.category = query.category;
  if (query.keyword) params.keyword = query.keyword;
  if (typeof query.minPrice === "number" && !Number.isNaN(query.minPrice)) params["price[gte]"] = query.minPrice;
  if (typeof query.maxPrice === "number" && !Number.isNaN(query.maxPrice)) params["price[lte]"] = query.maxPrice;
  return params;
}

export async function getProducts(query: ProductQuery = {}): Promise<ApiList<Product>> {
  const { data } = await api.get<ApiList<Product>>("/products", { params: productParams(query) });
  return data;
}

export async function getProduct(id: string): Promise<Product> {
  const { data } = await api.get<{ data: Product }>(`/products/${id}`);
  return data.data;
}

export async function getProductReviews(
  id: string,
  query: { page?: number; limit?: number } = {},
): Promise<ApiList<Review>> {
  const { data } = await api.get<ApiList<Review>>(`/products/${id}/reviews`, { params: query });
  return data;
}

export async function addProductReview(payload: { review: string; rating: number; product: string }) {
  const { data } = await api.post<{ data: Review }>("/reviews", payload);
  return data.data;
}

export async function getCategories(query: { page?: number; limit?: number } = {}): Promise<ApiList<Category>> {
  const { data } = await api.get<ApiList<Category>>("/categories", { params: query });
  return data;
}

export async function getCategory(id: string): Promise<Category> {
  const { data } = await api.get<{ data: Category }>(`/categories/${id}`);
  return data.data;
}

export async function getCategorySubcategories(id: string): Promise<ApiList<Subcategory>> {
  const { data } = await api.get<ApiList<Subcategory>>(`/categories/${id}/subcategories`);
  return data;
}

export async function getSubcategories(query: { page?: number; limit?: number } = {}): Promise<ApiList<Subcategory>> {
  const { data } = await api.get<ApiList<Subcategory>>("/subcategories", { params: query });
  return data;
}

export async function getBrands(query: { page?: number; limit?: number } = {}): Promise<ApiList<Brand>> {
  const { data } = await api.get<ApiList<Brand>>("/brands", { params: query });
  return data;
}

export async function getBrand(id: string): Promise<Brand> {
  const { data } = await api.get<{ data: Brand }>(`/brands/${id}`);
  return data.data;
}

/* --------------------------------- cart ---------------------------------- */

export async function getCart(): Promise<CartResponse> {
  const { data } = await api.get<CartResponse>("/cart");
  return data;
}

export async function addToCart(productId: string): Promise<CartResponse> {
  const { data } = await api.post<CartResponse>("/cart", { productId });
  return data;
}

export async function updateCartItem(productId: string, count: number): Promise<CartResponse> {
  const { data } = await api.put<CartResponse>(`/cart/${productId}`, { count });
  return data;
}

export async function removeCartItem(productId: string): Promise<CartResponse> {
  const { data } = await api.delete<CartResponse>(`/cart/${productId}`);
  return data;
}

export async function clearCart(): Promise<CartResponse> {
  const { data } = await api.delete<CartResponse>("/cart");
  return data;
}

/* -------------------------------- wishlist -------------------------------- */

export async function getWishlist(): Promise<WishlistResponse> {
  const { data } = await api.get<WishlistResponse>("/wishlist");
  return data;
}

export async function addToWishlist(productId: string): Promise<WishlistResponse> {
  const { data } = await api.post<WishlistResponse>("/wishlist", { productId });
  return data;
}

export async function removeFromWishlist(productId: string): Promise<WishlistResponse> {
  const { data } = await api.delete<WishlistResponse>(`/wishlist/${productId}`);
  return data;
}

/* --------------------------------- orders -------------------------------- */

export async function createCashOrder(cartId: string, shippingAddress: ShippingAddress) {
  const { data } = await api.post<{ status: string; data: Order }>(`/orders/${cartId}`, { shippingAddress });
  return data;
}

export async function createCheckoutSession(cartId: string, shippingAddress: ShippingAddress) {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const { data } = await api.post<CheckoutSession>(
    `/orders/checkout-session/${cartId}`,
    { shippingAddress },
    { params: { url: origin } },
  );
  return data;
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  const { data } = await api.get<Order[]>(`/orders/user/${userId}`);
  return data;
}

/* -------------------------------- addresses ------------------------------- */

export async function getAddresses(): Promise<Address[]> {
  const { data } = await api.get<{ data: Address[] }>("/addresses");
  return data.data ?? [];
}

export async function addAddress(payload: Omit<Address, "_id">): Promise<Address[]> {
  const { data } = await api.post<{ data: Address[] }>("/addresses", payload);
  return data.data ?? [];
}

export async function removeAddress(id: string): Promise<Address[]> {
  const { data } = await api.delete<{ data: Address[] }>(`/addresses/${id}`);
  return data.data ?? [];
}
