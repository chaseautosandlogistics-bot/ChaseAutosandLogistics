import { handleApiError, ok } from "@/lib/api";
import { listProducts, parseCatalogFilters } from "@/services/catalog";

export async function GET(request: Request) {
  try {
    const filters = parseCatalogFilters(request.url);
    const result = await listProducts("electronics", filters);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
