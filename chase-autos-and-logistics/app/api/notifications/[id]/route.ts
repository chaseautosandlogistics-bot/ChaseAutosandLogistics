import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { getSession } from "@/lib/session";
import { Notification } from "@/models/Notification";

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return fail("Authentication required.", 401);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Notification not found.", 404);

    await connectDB();
    const updated = await Notification.findOneAndUpdate(
      { _id: id, recipient: session.sub },
      { read: true },
      { new: true }
    );
    if (!updated) return fail("Notification not found.", 404);

    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return fail("Authentication required.", 401);
    const { id } = await params;

    await connectDB();
    await Notification.deleteOne({ _id: id, recipient: session.sub });
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
