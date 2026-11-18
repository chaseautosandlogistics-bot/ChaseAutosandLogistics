import type { ProductType } from "@/lib/constants";

export interface ProductCardData {
  id: string;
  productType: ProductType;
  name: string;
  slug: string;
  image?: string;
  brand: string;
  price: number;
  discountedPrice?: number;
  category: string;
  availability: "available" | "preorder" | "out_of_stock";
  rating: number;
  reviewCount: number;
  meta?: string[];
  href: string;
}

export interface CartLineDTO {
  id: string;
  productType: ProductType;
  productId: string;
  name: string;
  slug: string;
  image?: string;
  price: number;
  quantity: number;
  total: number;
  available: boolean;
  preorder: boolean;
}

export interface CartSummaryDTO {
  items: CartLineDTO[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  couponCode?: string;
  count: number;
}

export interface AddressDTO {
  _id?: string;
  label?: string;
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode?: string;
  isDefault?: boolean;
}

export interface SessionUserDTO {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  kind: "customer" | "staff";
  avatar?: string;
  permissions: string[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface DashboardStatsDTO {
  totalCarOrders: number;
  totalElectronicsOrders: number;
  activePreorders: number;
  totalSpent: number;
  pendingPayments: number;
  openTickets: number;
}

export interface AdminOverviewDTO {
  totalRevenue: number;
  carsSold: number;
  electronicsSold: number;
  totalOrders: number;
  totalPreorders: number;
  totalCustomers: number;
  pendingOrders: number;
  pendingPayments: number;
  weeklySales: { label: string; value: number }[];
  monthlySales: { label: string; value: number }[];
  yearlySales: { label: string; value: number }[];
  carRevenue: number;
  electronicsRevenue: number;
  orderStats: { label: string; value: number }[];
  customerGrowth: { label: string; value: number }[];
}
