import mongoose, { Schema, type Document, type Model } from "mongoose";

/**
 * Key/value content store powering the admin Content Management module.
 * Examples: "home.hero", "about.story", "whyUs.items", "support.faqs",
 * "footer.links", "contact.info".
 */
export interface IWebsiteContent extends Document {
  _id: mongoose.Types.ObjectId;
  key: string;
  section: string;
  value: unknown;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const WebsiteContentSchema = new Schema<IWebsiteContent>(
  {
    key: { type: String, required: true, unique: true, index: true },
    section: { type: String, required: true, index: true },
    value: { type: Schema.Types.Mixed, required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

export const WebsiteContent: Model<IWebsiteContent> =
  (mongoose.models.WebsiteContent as Model<IWebsiteContent>) ||
  mongoose.model<IWebsiteContent>("WebsiteContent", WebsiteContentSchema);
