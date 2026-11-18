import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS, PREORDER_STATUSES, type PreorderStatus } from "@/lib/constants";
import { Preorder } from "@/models/Preorder";
import { createNotification } from "@/services/notifications";
import { logActivity } from "@/services/activity";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(PERMISSIONS.PREORDERS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Preorder not found.", 404);

    await connectDB();
    const preorder = await Preorder.findById(id).lean();
    if (!preorder) return fail("Preorder not found.", 404);
    return ok(preorder);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(PERMISSIONS.PREORDERS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Preorder not found.", 404);

    const body = (await request.json()) as {
      status?: PreorderStatus;
      adminNotes?: string;
      estimatedDelivery?: string;
      expectedArrival?: string;
      cancellationRequested?: boolean;
    };

    if (body.status && !PREORDER_STATUSES.includes(body.status)) {
      return fail("Invalid preorder status.", 400);
    }

    await connectDB();
    const preorder = await Preorder.findById(id);
    if (!preorder) return fail("Preorder not found.", 404);

    if (body.status) preorder.status = body.status;
    if (body.adminNotes !== undefined) preorder.adminNotes = body.adminNotes;
    if (body.estimatedDelivery !== undefined) {
      preorder.estimatedDelivery = body.estimatedDelivery;
    }
    if (body.expectedArrival) preorder.expectedArrival = new Date(body.expectedArrival);
    if (body.cancellationRequested !== undefined) {
      preorder.cancellationRequested = body.cancellationRequested;
    }
    await preorder.save();

    if (body.status) {
      await createNotification({
        recipient: preorder.user.toString(),
        title: "Preorder update",
        message: `Your preorder ${preorder.reference} is now ${body.status.replace(/_/g, " ")}.`,
        type: "preorder",
        link: `/dashboard/preorders/${preorder._id}`,
      });
    }

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "preorder.update",
      module: "preorders",
      description: `Updated preorder ${preorder.reference}`,
      targetId: id,
    });

    return ok(preorder);
  } catch (error) {
    return handleApiError(error);
  }
}
