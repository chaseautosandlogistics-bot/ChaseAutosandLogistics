import mongoose, { Schema, type Document, type Model } from "mongoose";
import {
  CONDITIONS,
  FUEL_TYPES,
  TRANSMISSIONS,
} from "@/lib/constants";

export interface ICar extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  brand: string;
  modelName: string;
  year: number;
  category: string;
  price: number;
  discountedPrice?: number;
  description: string;
  condition: (typeof CONDITIONS)[number];
  mileage: number;
  transmission: (typeof TRANSMISSIONS)[number];
  fuelType: (typeof FUEL_TYPES)[number];
  engineCapacity?: string;
  colour?: string;
  images: string[];
  availability: "available" | "preorder" | "out_of_stock";
  stockQuantity: number;
  preorderEnabled: boolean;
  preorderDepositPercent: number;
  estimatedDelivery?: string;
  specs?: Record<string, string>;
  featured: boolean;
  published: boolean;
  rating: number;
  reviewCount: number;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

const CarSchema = new Schema<ICar>(
  {
    name: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    brand: { type: String, required: true, trim: true, index: true },
    modelName: { type: String, required: true, trim: true, index: true },
    year: { type: Number, required: true, index: true },
    category: { type: String, required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    discountedPrice: { type: Number, min: 0 },
    description: { type: String, required: true },
    condition: { type: String, enum: CONDITIONS, default: "Brand New" },
    mileage: { type: Number, default: 0 },
    transmission: { type: String, enum: TRANSMISSIONS, default: "Automatic" },
    fuelType: { type: String, enum: FUEL_TYPES, default: "Petrol" },
    engineCapacity: { type: String },
    colour: { type: String },
    images: { type: [String], default: [] },
    availability: {
      type: String,
      enum: ["available", "preorder", "out_of_stock"],
      default: "available",
      index: true,
    },
    stockQuantity: { type: Number, default: 0 },
    preorderEnabled: { type: Boolean, default: false },
    preorderDepositPercent: { type: Number, default: 30 },
    estimatedDelivery: { type: String },
    specs: { type: Map, of: String, default: {} },
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: true, index: true },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

CarSchema.index({ name: "text", brand: "text", modelName: "text", description: "text" });
CarSchema.index({ price: 1, year: -1 });

export const Car: Model<ICar> =
  (mongoose.models.Car as Model<ICar>) || mongoose.model<ICar>("Car", CarSchema);
