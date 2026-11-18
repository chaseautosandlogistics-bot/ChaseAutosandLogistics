import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS, ORDER_STATUSES, type OrderStatus } from "@/lib/constants";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import { createNotification } from "@/services/notifications";
import { logActivity } from "@/services/activity";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(PERMISSIONS.ORDERS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Order not found.", 404);

    await connectDB();
    const order = await Order.findById(id).lean();
    if (!order) return fail("Order not found.", 404);

    const customer = await User.findById((order as { user: unknown }).user)
      .select("fullName email phone status")
      .lean();

    return ok({ order, customer });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(PERMISSIONS.ORDERS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Order not found.", 404);

    const body = (await request.json()) as {
      status?: OrderStatus;
      adminNotes?: string;
      trackingNumber?: string;
      carrier?: string;
      paymentStatus?: "pending" | "success" | "failed" | "refunded" | "abandoned";
    };

    if (body.status && !ORDER_STATUSES.includes(body.status)) {
      return fail("Invalid order status.", 400);
    }

    await connectDB();
    const order = await Order.findById(id);
    if (!order) return fail("Order not found.", 404);

    if (body.status) order.status = body.status;
    if (body.adminNotes !== undefined) order.adminNotes = body.adminNotes;
    if (body.trackingNumber !== undefined) order.trackingNumber = body.trackingNumber;
    if (body.carrier !== undefined) order.carrier = body.carrier;
    if (body.paymentStatus) order.paymentStatus = body.paymentStatus;
    await order.save();

    if (body.status) {
      await createNotification({
        recipient: order.user.toString(),
        title: "Order status updated",
        message: `Your order ${order.orderNumber} is now ${body.status.replace(/_/g, " ")}.`,
        type: "order",
        link: `/dashboard/orders/${order._id}`,
      });
    }

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "order.update",
      module: "orders",
      description: `Updated order ${order.orderNumber}`,
      targetId: id,
    });

    return ok(order);
  } catch (error) {
    return handleApiError(error);
  }
}
