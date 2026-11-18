import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IShipmentEvent {
  status: string;
  note?: string;
  location?: string;
  at: Date;
}

export interface IShipment extends Document {
  _id: mongoose.Types.ObjectId;
  order: mongoose.Types.ObjectId;
  trackingNumber: string;
  carrier: string;
  status: "pending" | "in_transit" | "out_for_delivery" | "delivered" | "failed";
  shippedAt?: Date;
  deliveredAt?: Date;
  events: IShipmentEvent[];
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ShipmentEventSchema = new Schema<IShipmentEvent>(
  {
    status: { type: String, required: true },
    note: { type: String },
    location: { type: String },
    at: { type: Date, default: Date.now },
  },
  { _id: true }
);

const ShipmentSchema = new Schema<IShipment>(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    trackingNumber: { type: String, required: true, index: true },
    carrier: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "in_transit", "out_for_delivery", "delivered", "failed"],
      default: "pending",
      index: true,
    },
    shippedAt: { type: Date },
    deliveredAt: { type: Date },
    events: { type: [ShipmentEventSchema], default: [] },
    updatedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

export const Shipment: Model<IShipment> =
  (mongoose.models.Shipment as Model<IShipment>) ||
  mongoose.model<IShipment>("Shipment", ShipmentSchema);
