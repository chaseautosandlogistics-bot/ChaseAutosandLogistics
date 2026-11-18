import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Shipment } from "@/models/Shipment";
import { Order } from "@/models/Order";
import { createNotification } from "@/services/notifications";
import { logActivity } from "@/services/activity";

const SHIPMENT_STATUSES = [
  "pending",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "failed",
] as const;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(PERMISSIONS.SHIPMENTS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Shipment not found.", 404);

    const body = (await request.json()) as {
      status?: (typeof SHIPMENT_STATUSES)[number];
      note?: string;
      location?: string;
    };
    if (body.status && !SHIPMENT_STATUSES.includes(body.status)) {
      return fail("Invalid shipment status.", 400);
    }

    await connectDB();
    const shipment = await Shipment.findById(id);
    if (!shipment) return fail("Shipment not found.", 404);

    if (body.status) {
      shipment.status = body.status;
      shipment.events.push({
        status: body.status,
        note: body.note,
        location: body.location,
        at: new Date(),
      } as never);
      if (body.status === "in_transit" && !shipment.shippedAt) {
        shipment.shippedAt = new Date();
      }
      if (body.status === "delivered") shipment.deliveredAt = new Date();
    }
    shipment.updatedBy = admin._id;
    await shipment.save();

    const order = await Order.findById(shipment.order);
    if (order && body.status) {
      const map: Record<string, string> = {
        pending: "awaiting_shipment",
        in_transit: "shipped",
        out_for_delivery: "shipped",
        delivered: "delivered",
        failed: "processing",
      };
      order.status = map[body.status] as never;
      await order.save();

      await createNotification({
        recipient: order.user.toString(),
        title: "Shipment update",
        message: `Order ${order.orderNumber} shipment is now ${body.status.replace(/_/g, " ")}.`,
        type: "shipment",
        link: `/dashboard/orders/${order._id}`,
      });
    }

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "shipment.update",
      module: "shipments",
      description: `Updated shipment ${shipment.trackingNumber}`,
      targetId: id,
    });

    return ok(shipment);
  } catch (error) {
    return handleApiError(error);
  }
}
