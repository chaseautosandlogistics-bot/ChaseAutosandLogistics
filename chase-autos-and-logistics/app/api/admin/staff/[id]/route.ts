import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS, STAFF_ROLES, type Role } from "@/lib/constants";
import { Admin } from "@/models/Admin";
import { staffSchema } from "@/lib/validators";
import { hashPassword } from "@/lib/password";
import { logActivity } from "@/services/activity";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin(PERMISSIONS.STAFF);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Staff account not found.", 404);

    const data = staffSchema.partial().parse(await request.json());
    if (data.role && !STAFF_ROLES.includes(data.role as Role)) {
      return fail("Invalid staff role.", 400);
    }

    await connectDB();
    const staff = await Admin.findById(id);
    if (!staff) return fail("Staff account not found.", 404);

    if (data.fullName) staff.fullName = data.fullName;
    if (data.phone) staff.phone = data.phone;
    if (data.role) staff.role = data.role as Role;
    if (data.status) staff.status = data.status;
    if (data.permissions !== undefined) {
      staff.permissions = data.permissions?.length
        ? (data.permissions as never)
        : undefined;
    }
    if (data.email) staff.email = data.email.toLowerCase();
    if (data.password) staff.password = await hashPassword(data.password);
    await staff.save();

    await logActivity({
      actor: actor._id.toString(),
      actorName: actor.fullName,
      actorRole: actor.role,
      action: "staff.update",
      module: "staff",
      description: `Updated staff account: ${staff.email}`,
      targetId: id,
    });

    const safe = staff.toObject();
    delete (safe as { password?: string }).password;
    return ok(safe);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin(PERMISSIONS.STAFF);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Staff account not found.", 404);

    if (id === actor._id.toString()) {
      return fail("You cannot delete your own account.", 400);
    }

    await connectDB();
    const staff = await Admin.findByIdAndDelete(id);
    if (!staff) return fail("Staff account not found.", 404);

    await logActivity({
      actor: actor._id.toString(),
      actorName: actor.fullName,
      actorRole: actor.role,
      action: "staff.delete",
      module: "staff",
      description: `Deleted staff account: ${staff.email}`,
      targetId: id,
    });

    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
