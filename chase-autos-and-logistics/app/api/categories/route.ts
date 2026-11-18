import { handleApiError, ok } from "@/lib/api";
import { getCategories } from "@/services/catalog";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") as "car" | "electronics" | null;
    const categories = await getCategories(type || undefined);
    return ok({ items: categories });
  } catch (error) {
    return handleApiError(error);
  }
}
