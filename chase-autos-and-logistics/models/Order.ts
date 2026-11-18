import mongoose, { Schema, type Document, type Model } from "mongoose";
import { ORDER_STATUSES, type OrderStatus, type PaymentStatus, type ProductType } from "@/lib/constants";

export interface IOrderItem {
  _id?: mongoose.Types.ObjectId;
  productType: ProductType;
  productId: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  image?: string;
  unitPrice: number;
  quantity: number;
  total: number;
  preorder: boolean;
  note?: string;
}

export interface IOrder extends Document {
  _id: mongoose.Types.ObjectId;
  orderNumber: string;
  user: mongoose.Types.ObjectId;
  customer: {
    fullName: string;
    email: string;
    phone: string;
  };
  items: IOrderItem[];
  orderType: "car" | "electronics" | "mixed";
  subtotal: number;
  deliveryFee: number;
  discount: number;
  couponCode?: string;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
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
  createdAt: Date;
  updatedAt: Date;
}

export const OrderItemSchema = new Schema<IOrderItem>(
  {
    productType: { type: String, enum: ["car", "electronics"], required: true },
    productId: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: { type: String },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    total: { type: Number, required: true, min: 0 },
    preorder: { type: Boolean, default: false },
    note: { type: String },
  },
  { _id: true }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    customer: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    items: { type: [OrderItemSchema], default: [] },
    orderType: {
      type: String,
      enum: ["car", "electronics", "mixed"],
      default: "electronics",
      index: true,
    },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    couponCode: { type: String },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "success", "failed", "refunded", "abandoned"],
      default: "pending",
      index: true,
    },
    paymentMethod: { type: String, default: "paystack" },
    paymentReference: { type: String, index: true },
    shippingAddress: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, required: true, default: "Nigeria" },
      postalCode: { type: String },
    },
    notes: { type: String },
    adminNotes: { type: String },
    trackingNumber: { type: String },
    carrier: { type: String },
  },
  { timestamps: true }
);

OrderSchema.index({ createdAt: -1 });

export const Order: Model<IOrder> =
  (mongoose.models.Order as Model<IOrder>) || mongoose.model<IOrder>("Order", OrderSchema);

export const OrderItem: Model<IOrderItem> =
  (mongoose.models.OrderItem as Model<IOrderItem>) ||
  mongoose.model<IOrderItem>("OrderItem", OrderItemSchema);
