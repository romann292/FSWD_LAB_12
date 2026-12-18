import { PROMO_CODES } from '../data/fallbackData';
import { CartTotals, Order, Product, Review, User } from '../types';
import { apiClient, authHeader } from './axiosClient';

/**
 * Lab 12 – NovaStore API service layer (Axios)
 * --------------------------------------------------------------
 * Every function below uses the shared Axios instance (apiClient)
 * to talk to the NestJS backend. The response interceptor already
 * unwraps the { success, data } envelope, so `res.data` is the payload.
 */

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

/* ---------------- raw shapes returned by the NestJS backend ---------------- */

/** One row of GET /store/cart (see StoreService.getCart). */
export interface ApiCartItem {
  id: number;
  productId: number;
  name: string;
  price: number;
  image: string;
  categoryLabel: string;
  quantity: number;
  lineTotal: number;
}

export interface CartResponse {
  items: ApiCartItem[];
  itemCount: number;
  totals: CartTotals;
}

interface ApiReviewList {
  averageRating: number;
  count: number;
  reviews: Review[];
}

/** OrderEntity as stored in PostgreSQL. */
interface ApiOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: string;
  promoCode?: string | null;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  grandTotal: number;
  status: string;
  items: Array<{
    productId: number;
    name: string;
    price: number;
    quantity: number;
    image?: string;
  }>;
  createdAt: string;
}

/* ------------------- mappers: backend -> frontend types -------------------- */

function toOrder(o: ApiOrder): Order {
  const lastComma = o.shippingAddress.lastIndexOf(',');
  const address = lastComma > -1 ? o.shippingAddress.slice(0, lastComma).trim() : o.shippingAddress;
  const city = lastComma > -1 ? o.shippingAddress.slice(lastComma + 1).trim() : undefined;
  const promo = o.promoCode
    ? PROMO_CODES[o.promoCode] ?? { code: o.promoCode, percent: 0, name: o.promoCode }
    : null;

  return {
    id: o.id,
    orderNumber: o.orderNumber,
    fullName: o.customerName,
    email: o.customerEmail,
    phone: o.customerPhone,
    address,
    city,
    paymentMethod: o.paymentMethod,
    status: o.status,
    items: (o.items ?? []).map((item) => ({
      productId: item.productId,
      name: item.name,
      price: Number(item.price),
      quantity: item.quantity,
      lineTotal: Number((item.price * item.quantity).toFixed(2)),
      image: item.image,
    })),
    totals: {
      subtotal: Number(o.subtotal),
      tax: Number(o.tax),
      shipping: Number(o.shipping),
      discount: Number(o.discount),
      grandTotal: Number(o.grandTotal),
      promo,
    },
    createdAt: o.createdAt,
  };
}

/**
 * Turns a backend cart row into a full Product. Uses the product already
 * loaded in the catalogue when available, otherwise builds a minimal one.
 */
export function cartItemToProduct(item: ApiCartItem, catalogue: Product[]): Product {
  const known = catalogue.find((p) => p.id === item.productId);
  if (known) return known;
  return {
    id: item.productId,
    name: item.name,
    category: 'other',
    categoryLabel: item.categoryLabel,
    price: Number(item.price),
    rating: 0,
    reviewsCount: 0,
    image: item.image,
    description: '',
    specs: [],
    inStock: true,
  };
}

export interface ReviewInput {
  name?: string;
  rating: number;
  title: string;
  comment: string;
  productId?: number;
}

export interface OrderInput {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city?: string;
  paymentMethod?: string;
  promoCode?: string;
}

export const storeApi = {
  /* ------------------------------ health ------------------------------ */

  async checkHealth(): Promise<boolean> {
    try {
      await apiClient.get('/health', { timeout: 4000 });
      return true;
    } catch {
      return false;
    }
  },

  /* ----------------------------- products ----------------------------- */

  async getProducts(params?: { category?: string; search?: string }): Promise<Product[]> {
    const res = await apiClient.get<Product[]>('/products', { params });
    return res.data;
  },

  async getProductById(id: number): Promise<Product> {
    const res = await apiClient.get<Product>(`/products/${id}`);
    return res.data;
  },

  /* ------------------------------ reviews ----------------------------- */

  async getReviews(productId?: number): Promise<Review[]> {
    const res = await apiClient.get<ApiReviewList | Review[]>('/store/reviews', {
      params: productId ? { productId } : undefined,
    });
    // Backend returns { averageRating, count, reviews }
    return Array.isArray(res.data) ? res.data : res.data.reviews ?? [];
  },

  async createReview(dto: ReviewInput, token?: string | null): Promise<Review> {
    const res = await apiClient.post<Review>('/store/reviews', dto, {
      headers: authHeader(token),
    });
    return res.data;
  },

  /* ------------------------------- auth ------------------------------- */

  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/login', {
      email,
      password,
    });
    return res.data;
  },

  async signup(dto: { name: string; email: string; password: string }): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/signup', dto);
    return res.data;
  },

  async getProfile(token: string): Promise<User> {
    const res = await apiClient.get<User>('/auth/me', {
      headers: authHeader(token),
    });
    return res.data;
  },

  async logout(token: string, refreshToken?: string | null): Promise<void> {
    await apiClient.post(
      '/auth/logout',
      refreshToken ? { refreshToken } : {},
      { headers: authHeader(token) },
    );
  },

  /* ------------------------------- cart ------------------------------- */

  async getCart(token: string, promo?: string): Promise<CartResponse> {
    const res = await apiClient.get<CartResponse>('/store/cart', {
      headers: authHeader(token),
      params: promo ? { promo } : undefined,
    });
    return res.data;
  },

  async addToCart(token: string, productId: number, quantity = 1): Promise<CartResponse> {
    const res = await apiClient.post<CartResponse>(
      '/store/cart/items',
      { productId, quantity },
      { headers: authHeader(token) },
    );
    return res.data;
  },

  async updateCartItem(token: string, productId: number, quantity: number): Promise<CartResponse> {
    const res = await apiClient.patch<CartResponse>(
      `/store/cart/items/${productId}`,
      { quantity },
      { headers: authHeader(token) },
    );
    return res.data;
  },

  async removeCartItem(token: string, productId: number): Promise<CartResponse> {
    const res = await apiClient.delete<CartResponse>(`/store/cart/items/${productId}`, {
      headers: authHeader(token),
    });
    return res.data;
  },

  async clearCart(token: string): Promise<{ cleared: boolean }> {
    const res = await apiClient.delete<{ cleared: boolean }>('/store/cart', {
      headers: authHeader(token),
    });
    return res.data;
  },

  /* ------------------------------ orders ------------------------------ */

  async createOrder(token: string, dto: OrderInput): Promise<Order> {
    const res = await apiClient.post<ApiOrder>('/store/orders', dto, {
      headers: authHeader(token),
    });
    return toOrder(res.data);
  },

  async getOrders(token: string): Promise<Order[]> {
    const res = await apiClient.get<ApiOrder[]>('/store/orders', {
      headers: authHeader(token),
    });
    return res.data.map(toOrder);
  },

  async getOrderByNumber(token: string, orderNumber: string): Promise<Order> {
    const res = await apiClient.get<ApiOrder>(
      `/store/orders/${encodeURIComponent(orderNumber)}`,
      { headers: authHeader(token) },
    );
    return toOrder(res.data);
  },
};
