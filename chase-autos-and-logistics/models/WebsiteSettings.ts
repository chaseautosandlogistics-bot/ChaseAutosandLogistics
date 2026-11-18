import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IWebsiteSettings extends Document {
  _id: mongoose.Types.ObjectId;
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
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const WebsiteSettingsSchema = new Schema<IWebsiteSettings>(
  {
    siteName: { type: String, default: "Chase Autos and Logistics" },
    slogan: { type: String, default: "Drive Smart. Live Better." },
    logoUrl: { type: String },
    contactEmail: { type: String, default: "support@chaseautosandlogistics.com" },
    contactPhone: { type: String, default: "+234 800 000 0000" },
    address: { type: String, default: "Victoria Island, Lagos, Nigeria" },
    currency: { type: String, default: "NGN" },
    deliveryFee: { type: Number, default: 25000, min: 0 },
    preorderDepositPercent: { type: Number, default: 30, min: 0, max: 100 },
    freeDeliveryThreshold: { type: Number, default: 0, min: 0 },
    socialLinks: {
      facebook: { type: String },
      instagram: { type: String },
      twitter: { type: String },
      linkedin: { type: String },
      youtube: { type: String },
    },
    maintenanceMode: { type: Boolean, default: false },
    updatedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

export const WebsiteSettings: Model<IWebsiteSettings> =
  (mongoose.models.WebsiteSettings as Model<IWebsiteSettings>) ||
  mongoose.model<IWebsiteSettings>("WebsiteSettings", WebsiteSettingsSchema);
