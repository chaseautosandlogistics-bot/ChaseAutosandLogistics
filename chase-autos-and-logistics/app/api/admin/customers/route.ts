import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { User } from "@/models/User";
import { Order } from "@/models/Order";
import { Preorder } from "@/models/Preorder";
import { logActivity } from "@/services/activity";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.CUSTOMERS);
    await connectDB();
    const { page, limit, skip, params } = parsePagination(request.url, 15);

    const query: Record<string, unknown> = { role: "customer" };
    const q = params.get("q");
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [{ fullName: rx }, { email: rx }, { phone: rx }];
    }
    const status = params.get("status");
    if (status) query.status = status;

    const [items, total, active, suspended] = await Promise.all([
      User.find(query)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
      User.countDocuments({ role: "customer", status: "active" }),
      User.countDocuments({ role: "customer", status: "suspended" }),
    ]);

    return ok({
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit) || 1,
      active,
      suspended,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin(PERMISSIONS.CUSTOMERS);
    const body = (await request.json()) as {
      id?: string;
      status?: "active" | "suspended";
    };
    if (!body.id || !mongoose.isValidObjectId(body.id)) {
      return fail("A valid customer is required.", 400);
    }
    if (!body.status) return fail("A status is required.", 400);

    await connectDB();
    const user = await User.findByIdAndUpdate(
      body.id,
      { status: body.status },
      { new: true }
    ).select("-password");
    if (!user) return fail("Customer not found.", 404);

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "customer.status",
      module: "customers",
      description: `Set ${user.email} status to ${body.status}`,
      targetId: body.id,
    });

    return ok(user);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.CUSTOMERS);
    const { id } = (await request.json()) as { id?: string };
    if (!id || !mongoose.isValidObjectId(id)) return fail("Invalid customer.", 400);

    await connectDB();
    const [user, orders, preorders] = await Promise.all([
      User.findById(id).select("-password").lean(),
      Order.find({ user: id }).sort({ createdAt: -1 }).limit(50).lean(),
      Preorder.find({ user: id }).sort({ createdAt: -1 }).limit(50).lean(),
    ]);
    if (!user) return fail("Customer not found.", 404);

    return ok({ user, orders, preorders });
  } catch (error) {
    return handleApiError(error);
  }
}
