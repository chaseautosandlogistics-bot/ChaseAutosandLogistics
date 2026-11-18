import { Schema, model, models, type Document, type Model } from "mongoose";

export interface ICategory extends Document {
  name: string;
  slug: string;
  type: "car" | "electronics";
  description?: string;
  image?: string;
  isActive: boolean;
  order: number;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ["car", "electronics"],
      required: true,
      index: true,
    },
    description: { type: String },
    image: { type: String },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

CategorySchema.index({ slug: 1, type: 1 }, { unique: true });

export const Category: Model<ICategory> =
  (models.Category as Model<ICategory>) ||
  model<ICategory>("Category", CategorySchema);
