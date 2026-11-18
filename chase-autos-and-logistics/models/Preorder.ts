import mongoose, { Schema, type Document, type Model } from "mongoose";
import { PREORDER_STATUSES, type PreorderStatus, type ProductType } from "@/lib/constants";

export interface IPreorder extends Document {
  _id: mongoose.Types.ObjectId;
  reference: string;
  user: mongoose.Types.ObjectId;
  customer: { fullName: string; email: string; phone: string };
  productType: ProductType;
  productId: mongoose.Types.ObjectId;
  productName: string;
  productSlug: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  depositAmount: number;
  amountPaid: number;
  outstandingBalance: number;
  status: PreorderStatus;
  paymentStatus: "pending" | "success" | "failed" | "refunded";
  expectedArrival?: Date;
  estimatedDelivery?: string;
  notes?: string;
  adminNotes?: string;
  cancellationRequested: boolean;
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PreorderSchema = new Schema<IPreorder>(
  {
    reference: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    customer: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    productType: { type: String, enum: ["car", "electronics"], required: true, index: true },
    productId: { type: Schema.Types.ObjectId, required: true, index: true },
    productName: { type: String, required: true },
    productSlug: { type: String, required: true },
    productImage: { type: String },
    quantity: { type: Number, default: 1, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    depositAmount: { type: Number, default: 0, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    outstandingBalance: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: PREORDER_STATUSES,
      default: "pending",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "success", "failed", "refunded"],
      default: "pending",
      index: true,
    },
    expectedArrival: { type: Date },
    estimatedDelivery: { type: String },
    notes: { type: String },
    adminNotes: { type: String },
    cancellationRequested: { type: Boolean, default: false },
    cancellationReason: { type: String },
  },
  { timestamps: true }
);

PreorderSchema.index({ createdAt: -1 });

export const Preorder: Model<IPreorder> =
  (mongoose.models.Preorder as Model<IPreorder>) ||
  mongoose.model<IPreorder>("Preorder", PreorderSchema);
