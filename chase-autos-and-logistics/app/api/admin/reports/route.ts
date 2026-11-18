import { handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { getAdminOverview } from "@/services/reports";

export async function GET() {
  try {
    await requireAdmin(PERMISSIONS.REPORTS);
    return ok(await getAdminOverview());
  } catch (error) {
    return handleApiError(error);
  }
}
