import { connectDB } from "@/lib/db";
import { handleApiError, ok, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Car } from "@/models/Car";
import { carSchema } from "@/lib/validators";
import { uniqueProductSlug } from "@/services/catalog";
import { logActivity } from "@/services/activity";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.CARS);
    await connectDB();
    const { page, limit, skip, params } = parsePagination(request.url, 15);

    const query: Record<string, unknown> = {};
    const q = params.get("q");
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [{ name: rx }, { brand: rx }];
    }
    const category = params.get("category");
    const availability = params.get("availability");
    const published = params.get("published");
    if (category) query.category = category;
    if (availability) query.availability = availability;
    if (published === "true") query.published = true;
    if (published === "false") query.published = false;

    const [items, total] = await Promise.all([
      Car.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Car.countDocuments(query),
    ]);

    return ok({ items, total, page, limit, pages: Math.ceil(total / limit) || 1 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(PERMISSIONS.CARS);
    const data = carSchema.parse(await request.json());

    await connectDB();
    const slug = await uniqueProductSlug("car", data.name);

    const car = await Car.create({
      ...data,
      slug,
      discountedPrice: data.discountedPrice ?? undefined,
    });

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "car.create",
      module: "cars",
      description: `Created vehicle: ${car.name}`,
      targetId: car._id.toString(),
    });

    return ok(car, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
