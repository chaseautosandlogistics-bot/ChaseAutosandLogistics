import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Car } from "@/models/Car";
import { carSchema } from "@/lib/validators";
import { uniqueProductSlug } from "@/services/catalog";
import { logActivity } from "@/services/activity";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(PERMISSIONS.CARS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Vehicle not found.", 404);

    await connectDB();
    const car = await Car.findById(id).lean();
    if (!car) return fail("Vehicle not found.", 404);
    return ok(car);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(PERMISSIONS.CARS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Vehicle not found.", 404);

    const data = carSchema.partial().parse(await request.json());
    await connectDB();

    const car = await Car.findById(id);
    if (!car) return fail("Vehicle not found.", 404);

    if (data.name && data.name !== car.name) {
      car.slug = await uniqueProductSlug("car", data.name, id);
    }
    Object.assign(car, data);
    if (data.discountedPrice === null) car.discountedPrice = undefined;
    await car.save();

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "car.update",
      module: "cars",
      description: `Updated vehicle: ${car.name}`,
      targetId: car._id.toString(),
    });

    return ok(car);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(PERMISSIONS.CARS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Vehicle not found.", 404);

    await connectDB();
    const car = await Car.findByIdAndDelete(id);
    if (!car) return fail("Vehicle not found.", 404);

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "car.delete",
      module: "cars",
      description: `Deleted vehicle: ${car.name}`,
      targetId: id,
    });

    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
