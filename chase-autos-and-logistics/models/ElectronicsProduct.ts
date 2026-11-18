import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IElectronicsProduct extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  brand: string;
  category: string;
  price: number;
  discountedPrice?: number;
  description: string;
  images: string[];
  specs?: Record<string, string>;
  warranty?: string;
  deliveryInfo?: string;
  stockQuantity: number;
  availability: "available" | "preorder" | "out_of_stock";
  preorderEnabled: boolean;
  preorderDepositPercent: number;
  estimatedDelivery?: string;
  featured: boolean;
  published: boolean;
  rating: number;
  reviewCount: number;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

const ElectronicsSchema = new Schema<IElectronicsProduct>(
  {
    name: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    brand: { type: String, required: true, trim: true, index: true },
    category: { type: String, required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    discountedPrice: { type: Number, min: 0 },
    description: { type: String, required: true },
    images: { type: [String], default: [] },
    specs: { type: Map, of: String, default: {} },
    warranty: { type: String },
    deliveryInfo: { type: String },
    stockQuantity: { type: Number, default: 0 },
    availability: {
      type: String,
      enum: ["available", "preorder", "out_of_stock"],
      default: "available",
      index: true,
    },
    preorderEnabled: { type: Boolean, default: false },
    preorderDepositPercent: { type: Number, default: 30 },
    estimatedDelivery: { type: String },
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: true, index: true },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ElectronicsSchema.index({ name: "text", brand: "text", description: "text" });
ElectronicsSchema.index({ price: 1 });

export const ElectronicsProduct: Model<IElectronicsProduct> =
  (mongoose.models.ElectronicsProduct as Model<IElectronicsProduct>) ||
  mongoose.model<IElectronicsProduct>(
    "ElectronicsProduct",
    ElectronicsSchema
  );
