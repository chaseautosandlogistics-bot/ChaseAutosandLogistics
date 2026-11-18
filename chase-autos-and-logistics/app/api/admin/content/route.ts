import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { WebsiteContent } from "@/models/WebsiteContent";
import { contentSchema } from "@/lib/validators";
import { logActivity } from "@/services/activity";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.CONTENT);
    await connectDB();
    const { searchParams } = new URL(request.url);
    const section = searchParams.get("section");

    const query = section ? { section } : {};
    const items = await WebsiteContent.find(query).sort({ key: 1 }).lean();
    return ok({ items, total: items.length });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const admin = await requireAdmin(PERMISSIONS.CONTENT);
    const body = (await request.json()) as {
      updates?: { key: string; section: string; value: unknown }[];
    };
    if (!Array.isArray(body.updates) || body.updates.length === 0) {
      return fail("No content updates were provided.", 400);
    }

    await connectDB();
    const validated = body.updates.map((update) => contentSchema.parse(update));

    await Promise.all(
      validated.map((update) =>
        WebsiteContent.findOneAndUpdate(
          { key: update.key },
          {
            key: update.key,
            section: update.section,
            value: update.value,
            updatedBy: admin._id,
          },
          { upsert: true, new: true }
        )
      )
    );

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "content.update",
      module: "content",
      description: `Updated ${validated.length} content block(s)`,
    });

    return ok({ updated: validated.length });
  } catch (error) {
    return handleApiError(error);
  }
}
