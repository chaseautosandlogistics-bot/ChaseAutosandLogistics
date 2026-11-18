import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Category } from "@/models/Category";
import { categorySchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { logActivity } from "@/services/activity";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(PERMISSIONS.CATEGORIES);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Category not found.", 404);

    const data = categorySchema.partial().parse(await request.json());
    await connectDB();

    const category = await Category.findById(id);
    if (!category) return fail("Category not found.", 404);

    if (data.name && data.name !== category.name) {
      category.slug = slugify(data.name);
    }
    Object.assign(category, data);
    await category.save();

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "category.update",
      module: "categories",
      description: `Updated category: ${category.name}`,
      targetId: id,
    });

    return ok(category);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(PERMISSIONS.CATEGORIES);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Category not found.", 404);

    await connectDB();
    const category = await Category.findByIdAndDelete(id);
    if (!category) return fail("Category not found.", 404);

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "category.delete",
      module: "categories",
      description: `Deleted category: ${category.name}`,
      targetId: id,
    });

    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
