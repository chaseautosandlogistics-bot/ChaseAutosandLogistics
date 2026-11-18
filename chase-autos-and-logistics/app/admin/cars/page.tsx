import Link from "next/link";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Car } from "@/models/Car";
import { ADMIN_PAGE_SIZE, CAR_CATEGORIES } from "@/lib/constants";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { Pagination, EmptyState } from "@/components/ui/Pagination";
import { CarsTable, NewCarButton } from "@/components/admin/CarsTable";
import { toDTOList, type CarDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

const AVAILABILITY = [
  { value: "available", label: "In Stock" },
  { value: "preorder", label: "Preorder" },
  { value: "out_of_stock", label: "Out of Stock" },
];

export default async function AdminCarsPage({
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

  let items: CarDTO[] = [];
  let pages = 1;
  let total = 0;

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
        Car.find(query)
          .sort({ createdAt: -1 })
          .skip((page - 1) * ADMIN_PAGE_SIZE)
          .limit(ADMIN_PAGE_SIZE)
          .lean(),
        Car.countDocuments(query),
      ]);
      items = toDTOList<CarDTO>(docs);
      total = count;
      pages = Math.ceil(total / ADMIN_PAGE_SIZE) || 1;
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
    return `/admin/cars?${params.toString()}`;
  };

  return (
    <div>
      <AdminPageHeader
        title="Vehicles"
        description="Manage the imported vehicles, smart cars and EVs in your catalogue."
        actions={<NewCarButton />}
      />

      <AdminFilters
        basePath="/admin/cars"
        initialValues={{ q, category, availability, published }}
        fields={[
          { name: "q", type: "search", placeholder: "Search by name or brand" },
          {
            name: "category",
            label: "Category",
            type: "select",
            options: CAR_CATEGORIES.map((c) => ({ value: c, label: c })),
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
          title="No vehicles found"
          message="Try adjusting your filters or add your first vehicle."
          action={
            <Link href="/admin/cars/new" className="btn-primary">
              Add vehicle
            </Link>
          }
        />
      ) : (
        <>
          <CarsTable cars={items} />
          <Pagination page={page} pages={pages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}
