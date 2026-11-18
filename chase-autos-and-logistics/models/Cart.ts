import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { ProductType } from "@/lib/constants";

export interface ICartItem {
  _id?: mongoose.Types.ObjectId;
  productType: ProductType;
  productId: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  image?: string;
  price: number;
  quantity: number;
  available: boolean;
  preorder: boolean;
  note?: string;
}

export interface ICart extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  items: ICartItem[];
  updatedAt: Date;
  createdAt: Date;
}

export const CartItemSchema = new Schema<ICartItem>(
  {
    productType: { type: String, enum: ["car", "electronics"], required: true },
    productId: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: { type: String },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    available: { type: Boolean, default: true },
    preorder: { type: Boolean, default: false },
    note: { type: String },
  },
  { _id: true }
);

const CartSchema = new Schema<ICart>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    items: { type: [CartItemSchema], default: [] },
  },
  { timestamps: true }
);

export const Cart: Model<ICart> =
  (mongoose.models.Cart as Model<ICart>) || mongoose.model<ICart>("Cart", CartSchema);
