import { fail, handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";
import { PERMISSIONS } from "@/lib/constants";

export async function POST(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.CONTENT);

    const formData = await request.formData();
    const file = formData.get("file");
    const folder = (formData.get("folder") as string) || "chase-autos-and-logistics";

    if (!(file instanceof File)) {
      return fail("No image file was provided.", 400);
    }

    const url = await uploadImage(file, folder);
    return ok({ url }, 201);
  } catch (error) {
    if (error instanceof Error && !error.message.includes("Administrator")) {
      return fail(error.message, 400);
    }
    return handleApiError(error);
  }
}
