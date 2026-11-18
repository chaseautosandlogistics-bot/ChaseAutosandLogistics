/**
 * Shared, serializable view-model types for the CHASE AUTOS AND LOGISTICS admin dashboard.
 *
 * These are plain TypeScript interfaces (no runtime/mongoose imports) so they can
 * be safely shared between server components (which query Mongoose) and client
 * components (which render/modify data). Server pages convert lean Mongoose
 * documents into these DTOs via {@link toDTO} / {@link toDTOList} before passing
 * them across the server/client boundary.
 */

export interface AdminNavItem {
  href: string;
  label: string;
  icon: string;
  permission: string;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

/** JSON-safe clone of a lean Mongoose document (ObjectId -> string, Date -> ISO string). */
export function toDTO<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

export function toDTOList<T>(docs: unknown[]): T[] {
  return JSON.parse(JSON.stringify(docs)) as T[];
}

export interface CarDTO {
  _id: string;
  name: string;
  slug?: string;
  brand: string;
  modelName: string;
  year: number;
  category: string;
  price: number;
  discountedPrice?: number | null;
  description: string;
  condition: string;
  mileage: number;
  transmission: string;
  fuelType: string;
  engineCapacity?: string;
  colour?: string;
  images: string[];
  availability: string;
  stockQuantity: number;
  preorderEnabled: boolean;
  preorderDepositPercent: number;
  estimatedDelivery?: string;
  featured: boolean;
  published: boolean;
  rating?: number;
  reviewCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ElectronicsDTO {
  _id: string;
  name: string;
  slug?: string;
  brand: string;
  category: string;
  price: number;
  discountedPrice?: number | null;
  description: string;
  images: string[];
  warranty?: string;
  deliveryInfo?: string;
  stockQuantity: number;
  availability: string;
  preorderEnabled: boolean;
  preorderDepositPercent: number;
  estimatedDelivery?: string;
  featured: boolean;
  published: boolean;
  rating?: number;
  reviewCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryDTO {
  _id: string;
  name: string;
  slug: string;
  type: "car" | "electronics";
  description?: string;
  image?: string;
  isActive: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderItemDTO {
  _id?: string;
  productType: "car" | "electronics";
  productId: string;
  name: string;
  slug: string;
  image?: string;
  unitPrice: number;
  quantity: number;
  total: number;
  preorder: boolean;
  note?: string;
}

export interface OrderDTO {
  _id: string;
  orderNumber: string;
  user: string;
  customer: { fullName: string; email: string; phone: string };
  items: OrderItemDTO[];
  orderType: "car" | "electronics" | "mixed";
  subtotal: number;
  deliveryFee: number;
  discount: number;
  couponCode?: string;
  total: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  paymentReference?: string;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode?: string;
  };
  notes?: string;
  adminNotes?: string;
  trackingNumber?: string;
  carrier?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerSummaryDTO {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  status: string;
  emailVerified: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface PreorderDTO {
  _id: string;
  reference: string;
  user: string;
  customer: { fullName: string; email: string; phone: string };
  productType: "car" | "electronics";
  productId: string;
  productName: string;
  productSlug: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  depositAmount: number;
  amountPaid: number;
  outstandingBalance: number;
  status: string;
  paymentStatus: string;
  expectedArrival?: string;
  estimatedDelivery?: string;
  notes?: string;
  adminNotes?: string;
  cancellationRequested: boolean;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentDTO {
  _id: string;
  reference: string;
  user: string;
  order?: string;
  preorder?: string;
  purpose: string;
  amount: number;
  currency: string;
  status: string;
  method: string;
  channel?: string;
  paidAt?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const SHIPMENT_STATUSES = [
  "pending",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "failed",
] as const;

export const SHIPMENT_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  in_transit: "In Transit",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  failed: "Failed",
};

export interface ShipmentEventDTO {
  _id?: string;
  status: string;
  note?: string;
  location?: string;
  at: string;
}

export interface ShipmentDTO {
  _id: string;
  order:
    | string
    | { _id: string; orderNumber?: string; total?: number; customer?: { fullName: string } };
  trackingNumber: string;
  carrier: string;
  status: string;
  shippedAt?: string;
  deliveredAt?: string;
  events: ShipmentEventDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface CouponDTO {
  _id: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minOrder: number;
  maxDiscount?: number;
  usageLimit?: number;
  usedCount: number;
  appliesTo: "all" | "car" | "electronics";
  active: boolean;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StaffDTO {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  permissions?: string[];
  status: string;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDTO {
  _id: string;
  user: string;
  userName: string;
  productType: "car" | "electronics";
  productId: string;
  productName: string;
  rating: number;
  title?: string;
  comment: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface TicketMessageDTO {
  _id?: string;
  author: string;
  authorName: string;
  authorType: "customer" | "staff";
  message: string;
  createdAt: string;
}

export interface TicketDTO {
  _id: string;
  ticketNumber: string;
  user?: string;
  name: string;
  email: string;
  phone?: string;
  order?: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  messages: TicketMessageDTO[];
  lastReplyAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationDTO {
  _id: string;
  title: string;
  message: string;
  type: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityDTO {
  _id: string;
  actor?: string;
  actorName: string;
  actorRole: string;
  action: string;
  module: string;
  description: string;
  targetId?: string;
  createdAt: string;
}

export interface ContentDTO {
  _id: string;
  key: string;
  section: string;
  value: unknown;
  updatedAt: string;
}

export interface SettingsDTO {
  siteName: string;
  slogan: string;
  logoUrl?: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  currency: string;
  deliveryFee: number;
  preorderDepositPercent: number;
  freeDeliveryThreshold: number;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
    youtube?: string;
  };
  maintenanceMode: boolean;
}
