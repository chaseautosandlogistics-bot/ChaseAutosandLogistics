import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ISubscriber extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  source: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriberSchema = new Schema<ISubscriber>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    source: { type: String, default: "website" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Subscriber: Model<ISubscriber> =
  (mongoose.models.Subscriber as Model<ISubscriber>) ||
  mongoose.model<ISubscriber>("Subscriber", SubscriberSchema);
