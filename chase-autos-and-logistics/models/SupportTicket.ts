import mongoose, { Schema, type Document, type Model } from "mongoose";
import { TICKET_PRIORITIES, TICKET_STATUSES, type TicketStatus } from "@/lib/constants";

export interface ITicketMessage {
  _id?: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  authorName: string;
  authorType: "customer" | "staff";
  message: string;
  createdAt: Date;
}

export interface ISupportTicket extends Document {
  _id: mongoose.Types.ObjectId;
  ticketNumber: string;
  user?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  order?: mongoose.Types.ObjectId;
  subject: string;
  category: string;
  priority: (typeof TICKET_PRIORITIES)[number];
  status: TicketStatus;
  messages: ITicketMessage[];
  assignedTo?: mongoose.Types.ObjectId;
  lastReplyAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TicketMessageSchema = new Schema<ITicketMessage>(
  {
    author: { type: Schema.Types.ObjectId, required: true },
    authorName: { type: String, required: true },
    authorType: { type: String, enum: ["customer", "staff"], required: true },
    message: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const SupportTicketSchema = new Schema<ISupportTicket>(
  {
    ticketNumber: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    order: { type: Schema.Types.ObjectId, ref: "Order" },
    subject: { type: String, required: true },
    category: { type: String, default: "General" },
    priority: {
      type: String,
      enum: TICKET_PRIORITIES,
      default: "medium",
      index: true,
    },
    status: {
      type: String,
      enum: TICKET_STATUSES,
      default: "open",
      index: true,
    },
    messages: { type: [TicketMessageSchema], default: [] },
    assignedTo: { type: Schema.Types.ObjectId, ref: "Admin" },
    lastReplyAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

SupportTicketSchema.index({ createdAt: -1 });

export const SupportTicket: Model<ISupportTicket> =
  (mongoose.models.SupportTicket as Model<ISupportTicket>) ||
  mongoose.model<ISupportTicket>("SupportTicket", SupportTicketSchema);
