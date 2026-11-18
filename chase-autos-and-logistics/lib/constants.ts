export const ROLES = {
  CUSTOMER: "customer",
  SUPER_ADMIN: "super_admin",
  INVENTORY_MANAGER: "inventory_manager",
  ORDER_MANAGER: "order_manager",
  CUSTOMER_SUPPORT: "customer_support",
  FINANCE_MANAGER: "finance_manager",
  CONTENT_MANAGER: "content_manager",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const STAFF_ROLES: Role[] = [
  ROLES.SUPER_ADMIN,
  ROLES.INVENTORY_MANAGER,
  ROLES.ORDER_MANAGER,
  ROLES.CUSTOMER_SUPPORT,
  ROLES.FINANCE_MANAGER,
  ROLES.CONTENT_MANAGER,
];

export const ROLE_LABELS: Record<Role, string> = {
  [ROLES.CUSTOMER]: "Customer",
  [ROLES.SUPER_ADMIN]: "Super Admin",
  [ROLES.INVENTORY_MANAGER]: "Inventory Manager",
  [ROLES.ORDER_MANAGER]: "Order Manager",
  [ROLES.CUSTOMER_SUPPORT]: "Customer Support",
  [ROLES.FINANCE_MANAGER]: "Finance Manager",
  [ROLES.CONTENT_MANAGER]: "Content Manager",
};

/** Fine-grained permissions mapped to modules in the admin dashboard. */
export const PERMISSIONS = {
  DASHBOARD: "dashboard.view",
  CARS: "cars.manage",
  ELECTRONICS: "electronics.manage",
  CATEGORIES: "categories.manage",
  ORDERS: "orders.manage",
  PREORDERS: "preorders.manage",
  CUSTOMERS: "customers.manage",
  PAYMENTS: "payments.manage",
  SHIPMENTS: "shipments.manage",
  TICKETS: "tickets.manage",
  REVIEWS: "reviews.manage",
  CONTENT: "content.manage",
  SETTINGS: "settings.manage",
  STAFF: "staff.manage",
  REPORTS: "reports.view",
  NOTIFICATIONS: "notifications.manage",
  ACTIVITY: "activity.view",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [ROLES.INVENTORY_MANAGER]: [
    PERMISSIONS.DASHBOARD,
    PERMISSIONS.CARS,
    PERMISSIONS.ELECTRONICS,
    PERMISSIONS.CATEGORIES,
    PERMISSIONS.SHIPMENTS,
    PERMISSIONS.REVIEWS,
    PERMISSIONS.REPORTS,
  ],
  [ROLES.ORDER_MANAGER]: [
    PERMISSIONS.DASHBOARD,
    PERMISSIONS.ORDERS,
    PERMISSIONS.PREORDERS,
    PERMISSIONS.SHIPMENTS,
    PERMISSIONS.PAYMENTS,
    PERMISSIONS.NOTIFICATIONS,
    PERMISSIONS.REPORTS,
  ],
  [ROLES.CUSTOMER_SUPPORT]: [
    PERMISSIONS.DASHBOARD,
    PERMISSIONS.ORDERS,
    PERMISSIONS.CUSTOMERS,
    PERMISSIONS.TICKETS,
    PERMISSIONS.NOTIFICATIONS,
  ],
  [ROLES.FINANCE_MANAGER]: [
    PERMISSIONS.DASHBOARD,
    PERMISSIONS.PAYMENTS,
    PERMISSIONS.ORDERS,
    PERMISSIONS.PREORDERS,
    PERMISSIONS.REPORTS,
  ],
  [ROLES.CONTENT_MANAGER]: [
    PERMISSIONS.DASHBOARD,
    PERMISSIONS.CONTENT,
    PERMISSIONS.REVIEWS,
    PERMISSIONS.SETTINGS,
  ],
  [ROLES.CUSTOMER]: [],
};

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "awaiting_shipment",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PREORDER_STATUSES = [
  "pending",
  "awaiting_payment",
  "confirmed",
  "processing",
  "awaiting_shipment",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;
export type PreorderStatus = (typeof PREORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "pending",
  "success",
  "failed",
  "refunded",
  "abandoned",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const TICKET_STATUSES = [
  "open",
  "in_progress",
  "awaiting_customer",
  "resolved",
  "closed",
] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_PRIORITIES = ["low", "medium", "high", "urgent"] as const;

export const CAR_CATEGORIES = [
  "Smart Cars",
  "Electric Cars",
  "Luxury Cars",
  "SUVs",
  "Sedans",
  "Sports Cars",
  "Imported Cars",
] as const;

export const ELECTRONICS_CATEGORIES = [
  "Laptops",
  "Smartphones",
  "Smartwatches",
  "Gaming Consoles",
  "Accessories",
  "Smart Home Devices",
  "Other Electronics",
] as const;

export const PRODUCT_TYPES = ["car", "electronics"] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export const TRANSMISSIONS = ["Automatic", "Manual", "CVT", "Dual-Clutch"] as const;
export const FUEL_TYPES = ["Petrol", "Diesel", "Electric", "Hybrid", "Plug-in Hybrid"] as const;
export const CONDITIONS = ["Brand New", "Foreign Used", "Nigerian Used", "Certified Pre-Owned"] as const;

export const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  awaiting_payment: "Awaiting Payment",
  confirmed: "Confirmed",
  processing: "Processing",
  awaiting_shipment: "Awaiting Shipment",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
  success: "Successful",
  failed: "Failed",
  abandoned: "Abandoned",
  open: "Open",
  in_progress: "In Progress",
  awaiting_customer: "Awaiting Customer",
  resolved: "Resolved",
  closed: "Closed",
  published: "Published",
  draft: "Draft",
  available: "In Stock",
  preorder: "Preorder",
  out_of_stock: "Out of Stock",
};

export const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  awaiting_payment: "bg-orange-100 text-orange-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-indigo-100 text-indigo-700",
  awaiting_shipment: "bg-cyan-100 text-cyan-700",
  shipped: "bg-violet-100 text-violet-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
  refunded: "bg-slate-200 text-slate-700",
  success: "bg-emerald-100 text-emerald-700",
  failed: "bg-red-100 text-red-700",
  abandoned: "bg-slate-200 text-slate-600",
  open: "bg-amber-100 text-amber-700",
  in_progress: "bg-blue-100 text-blue-700",
  awaiting_customer: "bg-purple-100 text-purple-700",
  resolved: "bg-emerald-100 text-emerald-700",
  closed: "bg-slate-200 text-slate-600",
  available: "bg-emerald-100 text-emerald-700",
  preorder: "bg-amber-100 text-amber-700",
  out_of_stock: "bg-red-100 text-red-700",
};

export const ORDER_TYPE_LABELS: Record<string, string> = {
  car: "Vehicle",
  electronics: "Electronics",
};

export const SITE = {
  name: "Chase Autos and Logistics",
  slogan: "Drive Smart. Live Better.",
  email: "support@chaseautosandlogistics.com",
  phone: "+234 800 000 0000",
  address: "Victoria Island, Lagos, Nigeria",
  currency: "NGN",
};

export const DEFAULT_PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 15;
