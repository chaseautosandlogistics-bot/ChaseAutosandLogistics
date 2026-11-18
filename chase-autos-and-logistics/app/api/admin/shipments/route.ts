import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Shipment } from "@/models/Shipment";
import { Order } from "@/models/Order";
import { createNotification } from "@/services/notifications";
import { generateReference } from "@/lib/utils";
import { logActivity } from "@/services/activity";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.SHIPMENTS);
    await connectDB();
    const { page, limit, skip, params } = parsePagination(request.url, 15);

    const query: Record<string, unknown> = {};
    const status = params.get("status");
    if (status) query.status = status;

    const [items, total] = await Promise.all([
      Shipment.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("order", "orderNumber customer total")
        .lean(),
      Shipment.countDocuments(query),
    ]);

    return ok({ items, total, page, limit, pages: Math.ceil(total / limit) || 1 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(PERMISSIONS.SHIPMENTS);
    const body = (await request.json()) as {
      orderId?: string;
      carrier?: string;
      trackingNumber?: string;
    };
    if (!body.orderId || !mongoose.isValidObjectId(body.orderId)) {
      return fail("A valid order is required.", 400);
    }
    if (!body.carrier) return fail("A carrier is required.", 400);

    await connectDB();
    const order = await Order.findById(body.orderId);
    if (!order) return fail("Order not found.", 404);

    const trackingNumber = body.trackingNumber || generateReference("CA-TRK");

    const shipment = await Shipment.create({
      order: order._id,
      carrier: body.carrier,
      trackingNumber,
      status: "pending",
      events: [{ status: "pending", note: "Shipment created", at: new Date() }],
      updatedBy: admin._id,
    });

    order.trackingNumber = trackingNumber;
    order.carrier = body.carrier;
    if (order.status === "confirmed" || order.status === "processing") {
      order.status = "awaiting_shipment";
    }
    await order.save();

    await createNotification({
      recipient: order.user.toString(),
      title: "Shipment created",
      message: `A shipment has been created for order ${order.orderNumber} via ${body.carrier}.`,
      type: "shipment",
      link: `/dashboard/orders/${order._id}`,
    });

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "shipment.create",
      module: "shipments",
      description: `Created shipment ${trackingNumber} for ${order.orderNumber}`,
      targetId: shipment._id.toString(),
    });

    return ok(shipment, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
