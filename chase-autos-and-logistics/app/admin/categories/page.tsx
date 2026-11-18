import Link from "next/link";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Category } from "@/models/Category";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { EmptyState } from "@/components/ui/Pagination";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { toDTOList, type CategoryDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const type = typeof sp.type === "string" ? sp.type : "";

  let items: CategoryDTO[] = [];
  if (isDbConfigured()) {
    try {
      await connectDB();
      const query = type ? { type } : {};
      const docs = await Category.find(query).sort({ order: 1, name: 1 }).lean();
      items = toDTOList<CategoryDTO>(docs);
    } catch {
      items = [];
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Categories"
        description="Organise vehicles and electronics into shoppable categories."
      />

      <AdminFilters
        basePath="/admin/categories"
        initialValues={{ type }}
        fields={[
          {
            name: "type",
            label: "Type",
            type: "select",
            options: [
              { value: "car", label: "Vehicles" },
              { value: "electronics", label: "Electronics" },
            ],
          },
        ]}
      />

      {items.length === 0 ? (
        <EmptyState
          title="No categories yet"
          message="Create your first category to organise your catalogue."
          action={
            <Link href="/admin/categories" className="btn-outline">
              Refresh
            </Link>
          }
        />
      ) : (
        <CategoriesManager categories={items} />
      )}
    </div>
  );
}
