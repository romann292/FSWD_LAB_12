export interface Product {
  id: number;
  name: string;
  category: string;
  categoryLabel: string;
  price: number;
  oldPrice?: number | null;
  discount?: string | null;
  rating: number;
  reviewsCount: number;
  badge?: string | null;
  badgeColor?: string | null;
  image: string;
  description: string;
  specs: string[];
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface PromoInfo {
  code: string;
  percent: number;
  name: string;
}

export interface CartTotals {
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  grandTotal: number;
  promo: PromoInfo | null;
}

export interface Review {
  id: number;
  productId?: number | null;
  name: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
  avatarColor: string;
}

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
  image?: string;
}

export interface Order {
  id?: number;
  orderNumber: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city?: string;
  paymentMethod: string;
  status: string;
  items: OrderItem[];
  totals: CartTotals;
  createdAt: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  phone?: string;
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';
