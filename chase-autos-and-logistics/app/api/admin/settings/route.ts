import { handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { getSettings, updateSettings } from "@/services/settings";
import { settingsSchema } from "@/lib/validators";
import { logActivity } from "@/services/activity";

export async function GET() {
  try {
    await requireAdmin(PERMISSIONS.SETTINGS);
    const settings = await getSettings();
    return ok(settings);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin(PERMISSIONS.SETTINGS);
    const data = settingsSchema.partial().parse(await request.json());

    const settings = await updateSettings(data as never, admin._id.toString());

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "settings.update",
      module: "settings",
      description: "Updated website settings",
    });

    return ok(settings);
  } catch (error) {
    return handleApiError(error);
  }
}
