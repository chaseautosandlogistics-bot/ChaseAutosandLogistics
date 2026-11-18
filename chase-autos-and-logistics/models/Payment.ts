import mongoose, { Schema, type Document, type Model } from "mongoose";
import { PAYMENT_STATUSES, type PaymentStatus } from "@/lib/constants";

export interface IPayment extends Document {
  _id: mongoose.Types.ObjectId;
  reference: string;
  user: mongoose.Types.ObjectId;
  order?: mongoose.Types.ObjectId;
  preorder?: mongoose.Types.ObjectId;
  purpose: "order" | "preorder_deposit" | "preorder_balance";
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: string;
  channel?: string;
  gatewayResponse?: string;
  authorizationUrl?: string;
  paidAt?: Date;
  verifiedAt?: Date;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    reference: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    order: { type: Schema.Types.ObjectId, ref: "Order", index: true },
    preorder: { type: Schema.Types.ObjectId, ref: "Preorder", index: true },
    purpose: {
      type: String,
      enum: ["order", "preorder_deposit", "preorder_balance"],
      default: "order",
    },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "NGN" },
    status: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "pending",
      index: true,
    },
    method: { type: String, default: "paystack" },
    channel: { type: String },
    gatewayResponse: { type: String },
    authorizationUrl: { type: String },
    paidAt: { type: Date },
    verifiedAt: { type: Date },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

PaymentSchema.index({ createdAt: -1 });

export const Payment: Model<IPayment> =
  (mongoose.models.Payment as Model<IPayment>) ||
  mongoose.model<IPayment>("Payment", PaymentSchema);
