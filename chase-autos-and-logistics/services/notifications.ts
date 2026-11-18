import mongoose from "mongoose";
import { Notification } from "@/models/Notification";

export interface CreateNotificationInput {
  recipient: string | mongoose.Types.ObjectId;
  recipientType?: "customer" | "staff";
  title: string;
  message: string;
  type?: "order" | "preorder" | "payment" | "ticket" | "system" | "shipment";
  link?: string;
}

export async function createNotification(input: CreateNotificationInput) {
  return Notification.create({
    recipient: input.recipient,
    recipientType: input.recipientType ?? "customer",
    title: input.title,
    message: input.message,
    type: input.type ?? "system",
    link: input.link,
  });
}

export async function notifyMany(inputs: CreateNotificationInput[]) {
  if (!inputs.length) return;
  await Notification.insertMany(
    inputs.map((input) => ({
      recipient: input.recipient,
      recipientType: input.recipientType ?? "customer",
      title: input.title,
      message: input.message,
      type: input.type ?? "system",
      link: input.link,
    }))
  );
}

export async function notifyAllStaff(input: Omit<CreateNotificationInput, "recipient">) {
  const { Admin } = await import("@/models/Admin");
  const staff = await Admin.find({ status: "active" }).select("_id").lean();
  await notifyMany(
    staff.map((member) => ({
      ...input,
      recipient: member._id as mongoose.Types.ObjectId,
      recipientType: "staff" as const,
    }))
  );
}
