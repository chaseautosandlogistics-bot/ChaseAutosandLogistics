import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { ElectronicsProduct } from "@/models/ElectronicsProduct";
import { electronicsSchema } from "@/lib/validators";
import { uniqueProductSlug } from "@/services/catalog";
import { logActivity } from "@/services/activity";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(PERMISSIONS.ELECTRONICS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Product not found.", 404);

    await connectDB();
    const product = await ElectronicsProduct.findById(id).lean();
    if (!product) return fail("Product not found.", 404);
    return ok(product);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(PERMISSIONS.ELECTRONICS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Product not found.", 404);

    const data = electronicsSchema.partial().parse(await request.json());
    await connectDB();

    const product = await ElectronicsProduct.findById(id);
    if (!product) return fail("Product not found.", 404);

    if (data.name && data.name !== product.name) {
      product.slug = await uniqueProductSlug("electronics", data.name, id);
    }
    Object.assign(product, data);
    if (data.discountedPrice === null) product.discountedPrice = undefined;
    await product.save();

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "electronics.update",
      module: "electronics",
      description: `Updated electronics product: ${product.name}`,
      targetId: product._id.toString(),
    });

    return ok(product);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(PERMISSIONS.ELECTRONICS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Product not found.", 404);

    await connectDB();
    const product = await ElectronicsProduct.findByIdAndDelete(id);
    if (!product) return fail("Product not found.", 404);

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "electronics.delete",
      module: "electronics",
      description: `Deleted electronics product: ${product.name}`,
      targetId: id,
    });

    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
