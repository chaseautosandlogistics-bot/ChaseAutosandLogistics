import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { ProductType } from "@/lib/constants";

export interface IWishlistItem {
  _id?: mongoose.Types.ObjectId;
  productType: ProductType;
  productId: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  image?: string;
  price: number;
  addedAt: Date;
}

export interface IWishlist extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  items: IWishlistItem[];
}

const WishlistItemSchema = new Schema<IWishlistItem>(
  {
    productType: { type: String, enum: ["car", "electronics"], required: true },
    productId: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: { type: String },
    price: { type: Number, required: true },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const WishlistSchema = new Schema<IWishlist>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    items: { type: [WishlistItemSchema], default: [] },
  },
  { timestamps: true }
);

export const Wishlist: Model<IWishlist> =
  (mongoose.models.Wishlist as Model<IWishlist>) ||
  mongoose.model<IWishlist>("Wishlist", WishlistSchema);
