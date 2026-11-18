import Link from "next/link";
import { connectDB, isDbConfigured } from "@/lib/db";
import { ElectronicsProduct } from "@/models/ElectronicsProduct";
import { ADMIN_PAGE_SIZE, ELECTRONICS_CATEGORIES } from "@/lib/constants";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { Pagination, EmptyState } from "@/components/ui/Pagination";
import {
  ElectronicsTable,
  NewElectronicsButton,
} from "@/components/admin/ElectronicsTable";
import { toDTOList, type ElectronicsDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

const AVAILABILITY = [
  { value: "available", label: "In Stock" },
  { value: "preorder", label: "Preorder" },
  { value: "out_of_stock", label: "Out of Stock" },
];

export default async function AdminElectronicsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const value = (key: string) =>
    typeof sp[key] === "string" ? (sp[key] as string) : "";

  const page = Math.max(1, Number(value("page") || 1));
  const q = value("q");
  const category = value("category");
  const availability = value("availability");
  const published = value("published");

  let items: ElectronicsDTO[] = [];
  let pages = 1;

  if (isDbConfigured()) {
    try {
      await connectDB();
      const query: Record<string, unknown> = {};
      if (q) {
        const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        query.$or = [{ name: rx }, { brand: rx }];
      }
      if (category) query.category = category;
      if (availability) query.availability = availability;
      if (published === "true") query.published = true;
      if (published === "false") query.published = false;

      const [docs, count] = await Promise.all([
        ElectronicsProduct.find(query)
          .sort({ createdAt: -1 })
          .skip((page - 1) * ADMIN_PAGE_SIZE)
          .limit(ADMIN_PAGE_SIZE)
          .lean(),
        ElectronicsProduct.countDocuments(query),
      ]);
      items = toDTOList<ElectronicsDTO>(docs);
      pages = Math.ceil(count / ADMIN_PAGE_SIZE) || 1;
    } catch {
      items = [];
    }
  }

  const buildHref = (next: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (availability) params.set("availability", availability);
    if (published) params.set("published", published);
    params.set("page", String(next));
    return `/admin/electronics?${params.toString()}`;
  };

  return (
    <div>
      <AdminPageHeader
        title="Electronics"
        description="Manage laptops, smartphones, smartwatches, consoles and accessories."
        actions={<NewElectronicsButton />}
      />

      <AdminFilters
        basePath="/admin/electronics"
        initialValues={{ q, category, availability, published }}
        fields={[
          { name: "q", type: "search", placeholder: "Search by name or brand" },
          {
            name: "category",
            label: "Category",
            type: "select",
            options: ELECTRONICS_CATEGORIES.map((c) => ({ value: c, label: c })),
          },
          { name: "availability", label: "Availability", type: "select", options: AVAILABILITY },
          {
            name: "published",
            label: "Status",
            type: "select",
            options: [
              { value: "true", label: "Published" },
              { value: "false", label: "Draft" },
            ],
          },
        ]}
      />

      {items.length === 0 ? (
        <EmptyState
          title="No products found"
          message="Try adjusting your filters or add your first product."
          action={
            <Link href="/admin/electronics/new" className="btn-primary">
              Add product
            </Link>
          }
        />
      ) : (
        <>
          <ElectronicsTable products={items} />
          <Pagination page={page} pages={pages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}
