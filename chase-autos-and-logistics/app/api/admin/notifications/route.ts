import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Notification } from "@/models/Notification";
import { User } from "@/models/User";
import { notifyMany } from "@/services/notifications";
import { logActivity } from "@/services/activity";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.NOTIFICATIONS);
    await connectDB();
    const { limit } = parsePagination(request.url, 30);

    const items = await Notification.find({ recipientType: "staff" })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return ok({ items });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(PERMISSIONS.NOTIFICATIONS);
    const body = (await request.json()) as {
      title?: string;
      message?: string;
      audience?: "customers" | "staff";
      type?: "system" | "order" | "preorder" | "payment" | "ticket" | "shipment";
    };

    if (!body.title || !body.message) {
      return fail("A title and message are required.", 400);
    }

    await connectDB();
    const audience = body.audience === "staff" ? "staff" : "customers";

    if (audience === "staff") {
      const { Admin } = await import("@/models/Admin");
      const staff = await Admin.find({ status: "active" }).select("_id").lean();
      await notifyMany(
        staff.map((member) => ({
          recipient: member._id as never,
          recipientType: "staff" as const,
          title: body.title as string,
          message: body.message as string,
          type: body.type ?? "system",
        }))
      );
    } else {
      const users = await User.find({ role: "customer", status: "active" })
        .select("_id")
        .lean();
      await notifyMany(
        users.map((user) => ({
          recipient: user._id as never,
          recipientType: "customer" as const,
          title: body.title as string,
          message: body.message as string,
          type: body.type ?? "system",
        }))
      );
    }

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "notification.broadcast",
      module: "notifications",
      description: `Broadcast "${body.title}" to ${audience}`,
    });

    return ok({ sent: true }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
