import { connectDB, isDbConfigured } from "@/lib/db";
import { Review } from "@/models/Review";
import { ADMIN_PAGE_SIZE } from "@/lib/constants";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { Pagination, EmptyState } from "@/components/ui/Pagination";
import { ReviewsTable } from "@/components/admin/ReviewsTable";
import { toDTOList, type ReviewDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const value = (key: string) =>
    typeof sp[key] === "string" ? (sp[key] as string) : "";

  const page = Math.max(1, Number(value("page") || 1));
  const status = value("status");
  const productType = value("productType");

  let items: ReviewDTO[] = [];
  let pages = 1;
  let pending = 0;

  if (isDbConfigured()) {
    try {
      await connectDB();
      const query: Record<string, unknown> = {};
      if (status) query.status = status;
      if (productType) query.productType = productType;

      const [docs, count, pendingCount] = await Promise.all([
        Review.find(query)
          .sort({ createdAt: -1 })
          .skip((page - 1) * ADMIN_PAGE_SIZE)
          .limit(ADMIN_PAGE_SIZE)
          .lean(),
        Review.countDocuments(query),
        Review.countDocuments({ status: "pending" }),
      ]);
      items = toDTOList<ReviewDTO>(docs);
      pages = Math.ceil(count / ADMIN_PAGE_SIZE) || 1;
      pending = pendingCount;
    } catch {
      items = [];
    }
  }

  const buildHref = (next: number) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (productType) params.set("productType", productType);
    params.set("page", String(next));
    return `/admin/reviews?${params.toString()}`;
  };

  return (
    <div>
      <AdminPageHeader
        title="Reviews"
        description="Moderate customer reviews before they appear on the storefront."
        actions={
          pending > 0 ? (
            <span className="badge bg-amber-100 text-amber-700">
              {pending} awaiting moderation
            </span>
          ) : undefined
        }
      />

      <AdminFilters
        basePath="/admin/reviews"
        initialValues={{ status, productType }}
        fields={[
          {
            name: "status",
            label: "Status",
            type: "select",
            options: [
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
            ],
          },
          {
            name: "productType",
            label: "Product type",
            type: "select",
            options: [
              { value: "car", label: "Vehicle" },
              { value: "electronics", label: "Electronics" },
            ],
          },
        ]}
      />

      {items.length === 0 ? (
        <EmptyState
          title="No reviews found"
          message="Customer reviews will appear here for moderation."
        />
      ) : (
        <>
          <ReviewsTable reviews={items} />
          <Pagination page={page} pages={pages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}
