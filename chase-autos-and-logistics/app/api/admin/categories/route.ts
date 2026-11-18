import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Category } from "@/models/Category";
import { categorySchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { logActivity } from "@/services/activity";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.CATEGORIES);
    await connectDB();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");

    const query = type ? { type } : {};
    const items = await Category.find(query).sort({ order: 1, name: 1 }).lean();
    return ok({ items, total: items.length });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(PERMISSIONS.CATEGORIES);
    const data = categorySchema.parse(await request.json());

    await connectDB();
    const slug = slugify(data.name);
    const exists = await Category.findOne({ slug, type: data.type });
    if (exists) return fail("A category with this name already exists.", 409);

    const category = await Category.create({
      ...data,
      slug,
      image: data.image || undefined,
    });

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "category.create",
      module: "categories",
      description: `Created category: ${category.name}`,
      targetId: category._id.toString(),
    });

    return ok(category, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
